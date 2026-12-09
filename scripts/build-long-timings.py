#!/usr/bin/env python3
"""
Align every Yūsuf in Depth chapter script (English and Roman Hinglish) against
the real speech bursts and pauses in public/audio/longer/<lang>/<chapter>.mp3.

Writes src/data/yusufInDepthTimings.json containing:
  - sentences: [[start, end], ...] aligned to splitSentences() in src/lib/quotes.ts
  - quotes:    [{ start, end, exact, tail, lead }, ...] aligned to quoteSpans()

Requires ffmpeg on PATH to decode MP3 to mono 16 kHz float32 PCM.
"""

import array
import json
import math
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPTS_PATH = os.path.join(ROOT, 'src', 'data', 'yusufInDepthScripts.json')
MANIFEST_PATH = os.path.join(ROOT, 'public', 'audio', 'manifest.json')
OUT_PATH = os.path.join(ROOT, 'src', 'data', 'yusufInDepthTimings.json')

QUOTE_RE = re.compile(r'"[^"\n]+"|“[^”\n]+”')
CLAUSE_BREAK_RE = re.compile(r'([.!?,;:][”"]?)(\s+)')
# Must match splitSentences() in src/lib/quotes.ts:
# split on paragraph breaks (\n\n+) or sentence-ending punctuation followed by whitespace.
SENT_BREAK_RE = re.compile(r'([.!?。؟][”"]?)(\s+)|(\n{2,})')


def decode_rms(path: str, sr: int = 16000, win_ms: int = 10):
    proc = subprocess.run(
        ['ffmpeg', '-v', 'quiet', '-i', path, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'],
        stdout=subprocess.PIPE,
        check=True,
    )
    raw = proc.stdout
    arr = array.array('f')
    arr.frombytes(raw[: (len(raw) // 4) * 4])
    win = sr * win_ms // 1000
    frames = len(arr) // win
    rms = [0.0] * frames
    peak = 0.0
    for i in range(frames):
        o = i * win
        e = 0.0
        for x in arr[o : o + win]:
            e += x * x
        r = math.sqrt(e / win)
        rms[i] = r
        if r > peak:
            peak = r
    return rms, peak, len(arr) / sr


def cleaned_activity(rms, peak: float, floor_ratio: float = 0.025, min_peak_ratio: float = 0.08):
    """Frame-level voice activity with isolated soft breath / lip-smack islands suppressed."""
    n = len(rms)
    floor = peak * floor_ratio
    active = [r >= floor for r in rms]
    i = 0
    while i < n:
        if active[i]:
            j = i
            mx = 0.0
            while j < n and active[j]:
                if rms[j] > mx:
                    mx = rms[j]
                j += 1
            # Require >= 110 ms gap from real speech on both sides so a final /k/ or /t/
            # stop release (after a 60–90 ms closure) is kept as part of the word, while
            # isolated breath/lip-smack islands in pauses are still suppressed.
            if mx < peak * min_peak_ratio and (j - i) <= 25:
                left_quiet = all(rms[k] < peak * min_peak_ratio for k in range(max(0, i - 11), i))
                right_quiet = all(rms[k] < peak * min_peak_ratio for k in range(j, min(n, j + 11)))
                if left_quiet and right_quiet:
                    for k in range(i, j):
                        active[k] = False
            i = j
        else:
            i += 1
    return active


def silences_from_active(active, min_sil: float):
    n = len(active)
    out = []
    s = -1
    for k in range(n + 1):
        q = k < n and not active[k]
        if q and s < 0:
            s = k
        elif not q and s >= 0:
            if (k - s) * 0.01 >= min_sil:
                out.append((s * 0.01, k * 0.01))
            s = -1
    return out


def expand_edge(rms, peak: float, frame_start: int, frame_end: int, limit_frames: int = 5):
    """Expand a speech burst up to 50 ms outward while quiet fricative energy (>= 1% peak) is present."""
    n = len(rms)
    low = peak * 0.010
    s = frame_start
    steps = 0
    while s > 0 and steps < limit_frames and rms[s - 1] >= low:
        s -= 1
        steps += 1
    e = frame_end
    steps = 0
    while e < n and steps < limit_frames and rms[e] >= low:
        e += 1
        steps += 1
    return s * 0.01, e * 0.01


def extract_bursts(rms, peak: float, min_sil: float = 0.18, min_burst: float = 0.08):
    active = cleaned_activity(rms, peak, floor_ratio=0.025, min_peak_ratio=0.08)
    sils = silences_from_active(active, min_sil)
    fine = silences_from_active(active, 0.08)
    dur = len(rms) * 0.01
    raw = []
    prev = 0.0
    for a, b in sils:
        if a - prev >= min_burst:
            raw.append((prev, a))
        prev = b
    if dur - prev >= min_burst:
        raw.append((prev, dur))
    # Keep crisp edges, expanded slightly for unvoiced consonants without colliding with neighbors.
    bursts = []
    for idx, (a, b) in enumerate(raw):
        sa, sb = expand_edge(rms, peak, round(a * 100), round(b * 100), limit_frames=5)
        if idx > 0:
            sa = max(sa, bursts[-1][1] + 0.02)
        bursts.append((sa, sb))
    return bursts, fine


def split_clauses(text: str):
    out = []
    pos = 0
    for m in CLAUSE_BREAK_RE.finditer(text):
        end = m.start(2)
        ws = m.group(2)
        punc = m.group(1)[0]
        kind = 'para' if '\n\n' in ws else ('sent' if punc in '.!?' else 'clause')
        seg = text[pos:end]
        if seg.strip():
            out.append({'start': pos, 'end': end, 'text': seg, 'kind': kind})
        pos = m.end()
    if pos < len(text) and text[pos:].strip():
        out.append({'start': pos, 'end': len(text), 'text': text[pos:], 'kind': 'end'})
    return out


def split_sentences_ranges(text: str):
    out = []
    pos = 0
    for m in SENT_BREAK_RE.finditer(text):
        end = m.start(2) if m.group(1) is not None else m.start(3)
        seg = text[pos:end]
        if seg.strip():
            out.append((pos, end, seg))
        pos = m.end()
    if pos < len(text) and text[pos:].strip():
        out.append((pos, len(text), text[pos:]))
    return out


def word_weight(text: str, lang: str) -> float:
    expanded = text.replace('ﷺ', ' sallallahu alaihi wasallam ' if lang == 'hi' else ' peace be upon him ')
    w = 0.0
    for tok in re.split(r'\s+', expanded):
        core = re.sub(r'[^\w]', '', tok, flags=re.UNICODE)
        if not core:
            continue
        long_v = sum(1 for ch in core if ch in 'āīūĀĪŪ')
        w += 0.35 + len(core) * 0.55 + long_v * 0.35
    return w


def align_track(text: str, lang: str, audio_path: str):
    rms, peak, dur = decode_rms(audio_path)
    bursts, fine_sils = extract_bursts(rms, peak, min_sil=0.18, min_burst=0.08)
    clauses = split_clauses(text)
    cw = [max(0.3, word_weight(c['text'], lang)) for c in clauses]
    bd = [b[1] - b[0] for b in bursts]

    raw_rate = sum(bd) / sum(cw)
    # Detect tracks where the TTS omitted a block of text (e.g. hi/yusuf-in-depth-15).
    allow_skip = raw_rate < 0.091
    rate = 0.098 if allow_skip else raw_rate

    N = len(clauses)
    M = len(bursts)
    pcw = [0.0] * (N + 1)
    for i in range(N):
        pcw[i + 1] = pcw[i] + cw[i]
    pbd = [0.0] * (M + 1)
    for j in range(M):
        pbd[j + 1] = pbd[j] + bd[j]
    gap = [0.0] * (M + 1)
    for j in range(1, M):
        gap[j] = max(0.0, bursts[j][0] - bursts[j - 1][1])

    INF = 1e18
    dp = [[INF] * (M + 1) for _ in range(N + 1)]
    back = [[None] * (M + 1) for _ in range(N + 1)]
    dp[0][0] = 0.0

    steps = [(1, 1), (1, 2), (1, 3), (1, 4), (2, 1), (3, 1)]
    if allow_skip:
        steps += [(1, 0), (2, 0), (3, 0), (4, 0), (5, 0), (6, 0), (7, 0), (8, 0)]

    for i in range(N + 1):
        for j in range(M + 1):
            cur = dp[i][j]
            if cur >= INF:
                continue
            for di, dj in steps:
                ni, nj = i + di, j + dj
                if ni > N or nj > M:
                    continue
                if dj == 0:
                    # Only skip whole sentences/paragraphs if heavily supported by duration fit.
                    cost = 4.2 + 0.55 * di
                    if i > 0 and clauses[i - 1]['kind'] == 'clause':
                        cost += 2.0
                    if clauses[ni - 1]['kind'] == 'clause':
                        cost += 2.0
                else:
                    exp = (pcw[ni] - pcw[i]) * rate
                    act = pbd[nj] - pbd[j]
                    le = math.log((act + 0.15) / (exp + 0.15))
                    ae = act - exp
                    cost = 1.8 * le * le + 0.6 * ae * ae
                    if di == 1 and dj > 1:
                        max_in = max(gap[k] for k in range(j + 1, nj))
                        cost += (dj - 1) * (0.28 if exp > 1.8 else 0.75) + max(0.0, max_in - 0.42) * 1.4
                    elif di > 1 and dj == 1:
                        for k in range(i, ni - 1):
                            kd = clauses[k]['kind']
                            cost += 0.38 if kd == 'clause' else (1.5 if kd == 'sent' else 2.4)
                    # Prefer placing sentence/paragraph breaks on longer silences than micro-breaths.
                    if ni < N and nj < M:
                        kd = clauses[ni - 1]['kind']
                        g = gap[nj]
                        if kd in ('sent', 'para'):
                            if g < 0.22:
                                cost += 0.35
                            elif g >= 0.45:
                                cost -= 0.08
                if cur + cost < dp[ni][nj]:
                    dp[ni][nj] = cur + cost
                    back[ni][nj] = (i, j)

    groups = []
    i, j = N, M
    while i > 0 or j > 0:
        pi, pj = back[i][j]
        groups.append((pi, i, pj, j))
        i, j = pi, pj
    groups.reverse()

    # Compute per-clause timing + whether start/end sit on a real pause (and the gap width).
    clause_info = [None] * N
    last_end = 0.0
    for pi, ni, pj, nj in groups:
        if pj == nj:
            for k in range(pi, ni):
                clause_info[k] = {
                    'start': last_end,
                    'end': last_end,
                    'skipped': True,
                    'prev_gap': 0.0,
                    'next_gap': 0.0,
                }
            continue
        t0 = bursts[pj][0]
        t1 = bursts[nj - 1][1]
        prev_gap = (t0 - bursts[pj - 1][1]) if pj > 0 else t0
        next_gap = (bursts[nj][0] - t1) if nj < M else max(0.0, dur - t1)
        last_end = t1

        if ni - pi == 1:
            clause_info[pi] = {
                'start': t0,
                'end': t1,
                'skipped': False,
                'prev_gap': prev_gap,
                'next_gap': next_gap,
            }
        else:
            # Split merged burst proportionally, snapping internal splits to fine silences (>= 80ms) if close.
            gw = sum(cw[k] for k in range(pi, ni))
            cuts = []
            acc = 0.0
            for k in range(pi, ni - 1):
                acc += cw[k]
                est = t0 + (acc / gw) * (t1 - t0)
                best_sil = None
                best_dist = 0.35
                for sa, sb in fine_sils:
                    if sa <= t0 + 0.12 or sb >= t1 - 0.12:
                        continue
                    mid = 0.5 * (sa + sb)
                    d = abs(mid - est)
                    if d < best_dist:
                        best_dist = d
                        best_sil = (sa, sb)
                if best_sil and (not cuts or best_sil[0] > cuts[-1][1] + 0.12):
                    cuts.append((best_sil[0], best_sil[1], best_sil[1] - best_sil[0]))
                else:
                    cuts.append((est, est, 0.0))
            for idx, k in enumerate(range(pi, ni)):
                cs = t0 if idx == 0 else cuts[idx - 1][1]
                ce = t1 if idx == (ni - pi - 1) else cuts[idx][0]
                pg = prev_gap if idx == 0 else cuts[idx - 1][2]
                ng = next_gap if idx == (ni - pi - 1) else cuts[idx][2]
                clause_info[k] = {
                    'start': cs,
                    'end': ce,
                    'skipped': False,
                    'prev_gap': pg,
                    'next_gap': ng,
                }

    # Build sentence timings
    sent_ranges = split_sentences_ranges(text)
    sentences = []
    for s_start, s_end, _ in sent_ranges:
        cs = next(k for k, c in enumerate(clauses) if c['start'] <= s_start < c['end'])
        ce = next(k for k, c in enumerate(clauses) if c['start'] < s_end <= c['end'])
        a = clause_info[cs]['start']
        b = clause_info[ce]['end']
        if b < a:
            b = a
        sentences.append([round(a, 2), round(b, 2)])

    # Helper to compute true silent gap immediately before `t` or after `t`
    def measured_silence_before(t: float) -> float:
        f = max(0, min(len(rms), round(t * 100)))
        thr = peak * 0.025
        k = f - 1
        while k >= 0 and rms[k] < thr:
            k -= 1
        return (f - 1 - k) * 0.01

    def measured_silence_after(t: float) -> float:
        f = max(0, min(len(rms), round(t * 100)))
        thr = peak * 0.025
        k = f
        while k < len(rms) and rms[k] < thr:
            k += 1
        return (k - f) * 0.01

    # Build quote timings
    quotes = []
    for m in QUOTE_RE.finditer(text):
        qs, qe = m.start(), m.end()
        cs = next(k for k, c in enumerate(clauses) if c['start'] <= qs < c['end'])
        ce = next(k for k, c in enumerate(clauses) if c['start'] < qe <= c['end'])
        info_s = clause_info[cs]
        info_e = clause_info[ce]
        if info_s['skipped'] and info_e['skipped']:
            continue

        if qs == clauses[cs]['start']:
            q_start = info_s['start']
            pg = min(info_s['prev_gap'], measured_silence_before(q_start))
            exact = pg >= 0.16 and q_start >= 0.2
            lead = round(min(0.08, max(0.05, pg * 0.35)), 3) if exact else 0.0
        else:
            # Inline quote starting mid-clause: interpolate inside its own aligned clause burst.
            c = clauses[cs]
            pre_w = word_weight(text[c['start']:qs], lang)
            tot_w = max(0.01, word_weight(c['text'], lang))
            q_start = info_s['start'] + (pre_w / tot_w) * (info_s['end'] - info_s['start'])
            exact = False
            lead = 0.0

        if qe == clauses[ce]['end']:
            q_end = info_e['end']
            ng = min(info_e['next_gap'], measured_silence_after(q_end))
            tail = ng >= 0.16 and (dur - q_end) >= 0.2
        else:
            c = clauses[ce]
            pre_w = word_weight(text[c['start']:qe], lang)
            tot_w = max(0.01, word_weight(c['text'], lang))
            q_end = info_e['start'] + (pre_w / tot_w) * (info_e['end'] - info_e['start'])
            tail = False

        if q_end <= q_start + 0.05:
            continue
        quotes.append({
            'start': round(q_start, 2),
            'end': round(q_end, 2),
            'exact': exact,
            'tail': tail,
            'lead': lead,
        })

    return {'sentences': sentences, 'quotes': quotes}, [k for k, ci in enumerate(clause_info) if ci['skipped']], rms, peak


def main():
    with open(SCRIPTS_PATH, encoding='utf-8') as f:
        scripts = json.load(f)
    with open(MANIFEST_PATH, encoding='utf-8') as f:
        manifest = json.load(f)

    out = {}
    total_s = 0
    total_q = 0
    exact_starts = 0
    exact_tails = 0
    for lang in ('en', 'hi'):
        for ch, entry in scripts.items():
            key = f'{lang}/{ch}'
            clips = manifest.get(key)
            if not clips or not clips[0].get('path'):
                continue
            audio_path = os.path.join(ROOT, 'public', clips[0]['path'])
            if not os.path.exists(audio_path):
                print(f'WARN missing {audio_path}', file=sys.stderr)
                continue
            text = entry[lang]
            data, skipped, rms, peak = align_track(text, lang, audio_path)
            out[key] = data
            total_s += len(data['sentences'])
            total_q += len(data['quotes'])
            for q in data['quotes']:
                if q['exact']:
                    exact_starts += 1
                    # Verify no loud speech at hold point
                    hf = max(0, round((q['start'] - q['lead']) * 100))
                    if rms[hf] >= peak * 0.05:
                        print(f'WARN loud start hold in {key} at {q}', file=sys.stderr)
                if q['tail']:
                    exact_tails += 1
                    hf = min(len(rms) - 1, round((q['end'] + 0.02) * 100))
                    if rms[hf] >= peak * 0.05:
                        print(f'WARN loud end hold in {key} at {q}', file=sys.stderr)
            skip_note = f' (skipped clauses: {skipped[0]}..{skipped[-1]})' if skipped else ''
            print(f'{key:22s} sentences={len(data["sentences"]):2d} quotes={len(data["quotes"]):2d}{skip_note}')

    with open(OUT_PATH, 'w', encoding='utf-8') as f:
        json.dump(out, f, separators=(',', ':'))
        f.write('\n')

    size_kb = os.path.getsize(OUT_PATH) / 1024
    print(f'\nWrote {os.path.relpath(OUT_PATH, ROOT)} ({size_kb:.1f} KB): '
          f'{len(out)} tracks, {total_s} sentences, {total_q} quotes '
          f'({exact_starts} exact starts, {exact_tails} exact tails)')


if __name__ == '__main__':
    main()
