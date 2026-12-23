# Jarvis

निजी इस्तेमाल का Android assistant. Version 1: "Hey Jarvis" सुनकर chime बजाता है और "Yes sir" बोलता है।

- `jarvis/` में code बदलकर push करने पर GitHub Actions का **Jarvis APK** अपने आप चलता है।
- APK के लिए repo में दो secrets चाहिए: `JARVIS_KEYSTORE_BASE64` और `JARVIS_KEYSTORE_PASSWORD`।
- Signing key खो गई तो पुरानी app के ऊपर update install नहीं होगा, इसलिए उसका backup रखें।
- API key या signing key को कभी इस repo में न डालें।

Models के license के लिए [NOTICE.md](NOTICE.md) देखें।
