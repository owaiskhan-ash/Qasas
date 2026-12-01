# Signing a Play release

The build works with no secrets: it generates a throwaway key on the runner and
signs the bundle with that. That bundle installs fine and can be inspected, but
**it is not a Play upload**, because Play ties a listing to the key that first
uploaded it.

To upload, the workflow needs a real upload key, supplied as four repository
secrets. Once they are set, the same workflow signs with your key instead and
the release notes say so.

## 1. Generate the key

A PKCS12 file is used rather than a JKS, so it can be made without the JDK.

```bash
openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem \
  -days 12000 -nodes \
  -subj "/C=IN/ST=Maharashtra/L=Mumbai/O=Qasas/OU=Qasas/CN=Qasas"

openssl pkcs12 -export -inkey key.pem -in cert.pem \
  -out upload.p12 -name upload -passout pass:"YOUR_PASSWORD"
```

Keep `upload.p12` and the password somewhere safe and permanent. **If this key
is lost, the app can never be updated on Play** under the same listing, unless
Play App Signing is holding the real signing key and this is only the upload key.
That is the arrangement to prefer: let Play hold the signing key, and treat this
file as the upload key you can replace.

## 2. Add the secrets

In the repository, **Settings, Secrets and variables, Actions**, add:

| Secret | Value |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | the output of `base64 -w0 upload.p12` |
| `ANDROID_KEYSTORE_PASSWORD` | the password used above |
| `ANDROID_KEY_ALIAS` | `upload` |
| `ANDROID_KEY_PASSWORD` | the key password, usually the same as the store password |

Base64 in one line:

```bash
base64 -w0 upload.p12
```

On macOS, `base64 -i upload.p12` and strip the newlines.

## 3. Cut a release

Tag and push:

```bash
git tag -a v1.2.1 -m "Qasas 1.2.1"
git push origin v1.2.1
```

The workflow builds the APK and the bundle and attaches both to a release named
after the tag. The run summary prints the certificate that signed the bundle, so
you can confirm which key was used before uploading anything.

## 4. Upload

Play Console, **Create app**, then **Production, Create new release**, and upload
`qasas-release.aab`.

The first upload must be signed with the same key that will sign every later
upload. If you have not enabled Play App Signing yet, do it on that first upload;
Play then holds the app signing key and this file becomes only the upload key,
which is replaceable.

## Bumping the version

`versionCode` must increase by one for every upload, whether or not the
`versionName` changes. Both live in `android/app/build.gradle`:

```gradle
versionCode 3
versionName "1.2.1"
```
