(() => {
  // Opening scenes from the Qasas app, in poster order.
  const samples = [
    {
      "id": "yusuf",
      "title": "The Dream",
      "en": "In Canaan a boy dreamed. He woke with it still burning in him, and he could not keep it to himself. He went to his father and told him plainly what he had seen: eleven stars, and the sun, and the moon, all of them bowed low before him.",
      "hi": "Kana’an mein ek ladke ne khwaab dekha. Neend khuli, lekin khwaab andar hi andar roshan tha. Woh use apne tak nahi rakh paaya. Abbu ke paas gaya aur seedha bataya: \"Maine khwaab mein gyarah sitare dekhe, suraj aur chaand bhi. Sab mere saamne jhuk rahe the.\"",
      "refs": [
        "12:4"
      ]
    },
    {
      "id": "adam",
      "title": "The Announcement",
      "en": "Before there was anyone to watch, the earth was already here. Wide, dark, wet. Picture it: no name on any part of it, and no one to give one. And in the unseen, the angels stood in their ranks. They praised, and they declared His holiness. That was their work. Then the stillness broke. The first words ever spoken about the one who would walk this ground were spoken there, over the dust.",
      "hi": "Koi dekhne wala nahi tha. Koi ghar nahi tha jahan se laut kar aaya jaaye. Bas zameen thi, chaudi aur andheri, baarish ke baad ki mitti jaisi. Upar, farishte apne maqam par khade the. Phir khamoshi tooti. Farishton ne pehli baar suna ki zameen par aane wale insaan ke baare mein kya kaha gaya.",
      "refs": [
        "2:30"
      ]
    },
    {
      "id": "hud",
      "title": "A Brother to His People",
      "en": "The Qur’an remembers a people called ‘Ād, and a messenger sent from among them: Hūd, their brother. It places his warning at al-Aḥqāf. The name stays in the text; its exact place on a modern map does not. The story begins with a call, not a monument.",
      "hi": "Qur’an ‘Aad naam ki qaum ko yaad karta hai, aur unhi mein bheje gaye ek paighambar ko: Hud, unke apne logon mein se. Unki da‘wat al-Ahqaf mein yaad ki gayi hai. Yeh jagah aaj ke naqshay par kahan thi, Qur’an nahi batata. Kahani kisi imaarat se nahi, ek pukaar se shuru hoti hai.",
      "refs": [
        "46:21",
        "7:65",
        "11:50"
      ]
    },
    {
      "id": "maryam",
      "title": "The Vow",
      "en": "Maryam’s story begins before she is born. The Qur’an places her family alongside the families of Ādam, Nūḥ, and Ibrāhīm. Her mother was expecting a child when she made a promise to God: “My Lord, I have vowed to You what is in my womb. Please accept it from me.” She hoped the child would serve at the sanctuary. She could not yet know what that child’s life would become.",
      "hi": "Maryam ki kahani unke paida hone se pehle shuru hoti hai. Qur’an unke gharane ko Adam, Nuh aur Ibrahim ke gharane ke saath yaad karta hai. Unki maa ne apne hone wale bachche ko Allah ki ibadat ke liye waqf kar diya: \"Mere Rabb, mere pet mein jo hai, use Teri khidmat ke liye qubool farma.\" Unhone bachche ke duniyaavi mustaqbil ki nahi, Allah ki raza ki dua ki.",
      "refs": [
        "3:33",
        "3:34",
        "3:35"
      ]
    },
    {
      "id": "iblis",
      "title": "The Command",
      "en": "Before the refusal, there was a command. And before that command, the Qur’an takes us back to what Allah said to the angels.\n\n\"I am creating a human being from clay. When I have fashioned him and breathed into him of My spirit, fall down before him in prostration.\"\n\nThis was not a command to worship Adam. It was a command from Allah concerning Adam. The One who created gave the command; those addressed were to obey. The Qur’an tells us what happened next with a clarity that leaves no need for imagined scenes.\n\nThe angels prostrated. All of them, together. But one name stands apart in the account: Iblīs. He refused to be among those who prostrated. Surah Sad tells us he was arrogant, and Surah Al-Baqarah says he refused and acted arrogantly.\n\nThe story could have been told as a mystery: a hidden past, a forgotten name, a rank we are invited to guess at. But the Qur’an gives us something more important to begin with. A command was given. The angels obeyed. Iblīs refused.",
      "refs": [
        "38:71-74",
        "2:34",
        "15:28-31"
      ]
    }
  ]
  const names = ['Yūsuf', 'Ādam', 'Hūd', 'Maryam', 'Iblīs']
  const images = ['noir/dream.webp', 'noir/adam-new-c1s0.webp', 'landing/story-hud-1280.jpg', 'landing/story-maryam-1280.jpg', 'noir/iblis-noir-c01s00.webp']
  const get = selector => document.querySelector(selector)
  const menu = get('#menu')
  function toggleMenu(open) {
    menu.setAttribute('aria-expanded', String(open))
    get('#links').classList.toggle('open', open)
    menu.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu')
  }
  menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true')
  document.addEventListener('click', e => { if (!menu.contains(e.target)) toggleMenu(false) })
  document.addEventListener('keydown', e => { if (e.key === 'Escape') toggleMenu(false) })

  let current = 0
  const art = get('.backdrop')
  const frames = [art.firstElementChild]
  function move(step) {
    current = (current + step + 4) % 4
    const index = current
    if (!frames[index]) {
      const frame = new Image()
      frame.alt = ''
      frame.src = 'assets/' + images[index]
      art.append(frame)
      frames[index] = frame
    }
    frames[index].decode().then(() => {
      if (current !== index) return
      frames.forEach((img,i) => img.classList.toggle('active', i === index))
      art.classList.toggle('away', index !== 0)
    }).catch(() => {})
    get('#scene').textContent = names[index] + ' · ' + samples[index].title
    get('#number').textContent = '0' + (index + 1)
    get('.meter i').style.width = (index + 1) * 25 + '%'
    get('#listen').dataset.preview = index
  }
  get('#prev').onclick = () => move(-1)
  get('#next').onclick = () => move(1)

  const dialog = get('dialog')
  const audio = get('audio')
  const languages = document.querySelectorAll('[data-lang]')
  let sample
  function play(lang) {
    for (const button of languages) button.setAttribute('aria-pressed', String(button.dataset.lang === lang))
    get('.transcript p').textContent = sample[lang]
    get('.transcript p').lang = lang === 'hi' ? 'hi-Latn' : 'en'
    get('.transcript').scrollTop = 0
    get('#status').textContent = ''
    audio.src = 'assets/noir/' + sample.id + '-' + lang + '.mp3'
    audio.play().catch(error => {
      if (error.name !== 'AbortError') get('#status').textContent = 'Press play to start the preview.'
    })
  }
  for (const button of languages) button.onclick = () => play(button.dataset.lang)
  for (const button of document.querySelectorAll('[data-preview]')) {
    button.onclick = () => {
      const i = Number(button.dataset.preview)
      sample = samples[i]
      get('#sample-caption').textContent = names[i] + ' · Chapter I'
      get('#sample-title').textContent = sample.title
      get('#sample-art').style.backgroundImage = 'url(assets/' + images[i] + ')'
      get('.transcript small').textContent = 'Qur’an ' + sample.refs.join(' · ')
      get('.languages').hidden = !sample.hi
      dialog.showModal()
      dialog.scrollTop = 0
      play('en')
    }
  }
  dialog.onclose = () => audio.pause()
  dialog.onclick = event => {
    if (event.target !== dialog) return
    const box = dialog.getBoundingClientRect()
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close()
  }
})()

;(() => {
  const find = selector => document.querySelector(selector)
  const hero = find('.opening')
  const closing = find('.closing')
  const sky = find('.starlight')
  const art = find('.backdrop')
  const lamp = find('.lamplight')
  const motion = find('#motion')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const mouse = matchMedia('(hover: hover) and (pointer: fine)')
  const still = () => reduced.matches || document.body.classList.contains('still')
  let built = false

  // Reproduce object-fit: cover in the overlay's coordinate system.
  function align(img, overlay, point) {
    if (!img.naturalWidth) return
    const [x,y] = getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v)/100)
    const scale = Math.max(img.clientWidth/img.naturalWidth, img.clientHeight/img.naturalHeight)
    const width = img.naturalWidth * scale
    const height = img.naturalHeight * scale
    const box = img.getBoundingClientRect()
    const origin = overlay.offsetParent.getBoundingClientRect()
    // Ignore animated transforms on the sky when measuring the image.
    const left = point ? box.left-origin.left : img.offsetLeft
    const top = point ? box.top-origin.top : img.offsetTop
    overlay.style.left = left + (img.clientWidth-width)*x + (point ? point[0]*width : 0) + 'px'
    overlay.style.top = top + (img.clientHeight-height)*y + (point ? point[1]*height : 0) + 'px'
    if (!point) Object.assign(overlay.style,{width:width+'px',height:height+'px'})
  }
  const dream = art.firstElementChild
  const flame = closing.querySelector('img')
  const sync = () => {
    align(dream, sky)
    align(flame, lamp, [.42,.62])
  }
  dream.addEventListener('load', sync)
  flame.addEventListener('load', sync)
  const size = new ResizeObserver(sync)
  size.observe(dream)
  size.observe(flame)
  sync()

  // Layer several scales of noise once. Only the resulting cloud layer moves.
  function atmosphere() {
    if (built) return
    built = true
    const texture = document.createElement('canvas')
    const ctx = texture.getContext('2d')
    function noise(w,h) {
      texture.width = w
      texture.height = h
      const pixels = ctx.createImageData(w,h)
      for(let i=0;i<pixels.data.length;i+=4) {
        pixels.data[i] = pixels.data[i+1] = pixels.data[i+2] = Math.random()*255
        pixels.data[i+3] = 255
      }
      ctx.putImageData(pixels,0,0)
    }
    noise(160,160)
    const grain = texture.toDataURL()
    for(const section of [hero, closing]) {
      const layer = document.createElement('div')
      layer.className = 'film-noise'
      layer.style.backgroundImage = 'url(' + grain + ')'
      section.append(layer)
    }
    const mist = find('.mist').getContext('2d')
    for(let i=0;i<6;i++) {
      noise(9<<i,5<<i)
      mist.globalAlpha = 1/(i+1)
      mist.drawImage(texture,0,0,560,112)
    }
    const pixels = mist.getImageData(0,0,560,112)
    for(let i=0;i<pixels.data.length;i+=4) {
      pixels.data[i+3] = (pixels.data[i]-112)*4
      pixels.data[i] = pixels.data[i+1] = pixels.data[i+2] = 222
    }
    mist.putImageData(pixels,0,0)
    function light(parent, x, y, period) {
      const el = document.createElement('i')
      el.style.left = x + '%'
      el.style.top = y + '%'
      el.style.setProperty('--period', period + 's')
      el.style.setProperty('--delay', -Math.random()*period + 's')
      parent.append(el)
      return el
    }
    const stars = [[1406,56],[1263,82],[1502,91],[1342,107],[1173,147],
      [1064,183],[1232,215],[1138,238],[986,257],[1064,290],[910,314]]
    for(const [x,y] of stars) light(sky,x/16.72,y/9.41,3+Math.random()*5)
    const motes = find('.motes')
    for(let i=0;i<38;i++) {
      const mote = light(motes,33+Math.random()*66,27+Math.random()*66,7+Math.random()*12)
      mote.style.setProperty('--size', (1+Math.random()*1.7)+'px')
      mote.style.setProperty('--wind', (Math.random()*95-25)+'px')
    }
  }
  function preferences() {
    motion.hidden = reduced.matches
    if (!reduced.matches) atmosphere()
    if (still()) {
      art.style.removeProperty('--dx')
      art.style.removeProperty('--dy')
    }
  }
  motion.onclick = () => {
    const paused = document.body.classList.toggle('still')
    motion.title = paused ? 'Resume motion' : 'Pause motion'
    motion.setAttribute('aria-label',motion.title)
    motion.querySelector('path').setAttribute('d',paused?'M7 5L18 12 7 19Z':'M8 5v14m8-14v14')
    preferences()
  }
  reduced.addEventListener('change',preferences)
  preferences()
  const visibility = new IntersectionObserver(entries => {
    for(const entry of entries) entry.target.classList.toggle('dormant', !entry.isIntersecting)
  })
  visibility.observe(hero)
  visibility.observe(closing)

  hero.addEventListener('pointermove', event => {
    if (still() || !mouse.matches || art.classList.contains('away')) return
    const box = hero.getBoundingClientRect()
    art.style.setProperty('--dx', (event.clientX/box.width-.5)*12+'px')
    art.style.setProperty('--dy', ((event.clientY-box.top)/box.height-.5)*8+'px')
  })
  hero.addEventListener('pointerleave', () => {
    art.style.removeProperty('--dx')
    art.style.removeProperty('--dy')
  })
  for(const el of document.querySelectorAll('.pill,#listen,.sequence button')) {
    el.addEventListener('pointermove', event => {
      if (still() || !mouse.matches) return
      const box = el.getBoundingClientRect()
      el.style.setProperty('--mx', (event.clientX-box.left-box.width/2)*.065+'px')
      el.style.setProperty('--my', (event.clientY-box.top-box.height/2)*.14+'px')
    })
    el.addEventListener('pointerleave', () => {
      el.style.removeProperty('--mx')
      el.style.removeProperty('--my')
    })
  }
  const links = [...document.querySelectorAll('#links a')]
  // Track a narrow horizontal line just below the top of the viewport.
  let sections
  function observeSections() {
    sections?.disconnect()
    const top = Math.floor(innerHeight * .32)
    sections = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const link = links.find(a => a.hash === '#' + entry.target.id)
        if (entry.isIntersecting) link.setAttribute('aria-current', 'location')
        else link.removeAttribute('aria-current')
      }
    }, {rootMargin: '-' + top + 'px 0px -' + (innerHeight-top-1) + 'px 0px'})
    links.forEach(link => sections.observe(find(link.hash)))
  }
  observeSections()
  window.addEventListener('resize', observeSections)
})()
