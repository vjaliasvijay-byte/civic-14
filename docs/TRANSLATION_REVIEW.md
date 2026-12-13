# Translation Review Checklist

> **Status: First draft — NOT reviewed by native speakers.**
> All non-English strings below (Hindi `hi`, Kannada `kn`, Telugu `te`, and Tamil `ta`) are initial drafts and require review by native speakers before production sign-off.
> Keep placeholders (such as `{n}`, `{id}`, `{from}`, `{to}`, `{date}`, `{s}`, `{category}`, `{area}`, `{where}`, `{severity}`, `{also}`, `{m}`, `{km}`, `{plural}`) unchanged during edits.

## Spoken ID Prefixes (`src/i18n/index.js`)

| Locale | Prefix | English reference | Status |
| --- | --- | --- | --- |
| `hi` | `सी एल` | `C L` | Needs native review |
| `kn` | `ಸಿ ಎಲ್` | `C L` | Needs native review |
| `te` | `సి ఎల్` | `C L` | Needs native review |
| `ta` | `சி எல்` | `C L` | Needs native review |

## Hindi (`src/i18n/hi.json`)

| Key | English | Draft (hi) | Reviewed |
| --- | --- | --- | --- |
| `appName` | CivicLadder | CivicLadder | [ ] |
| `tagline` | Speak. Track. Escalate. | बोलें. ट्रैक करें. आगे बढ़ाएं. | [ ] |
| `langEn` | English | English | [ ] |
| `langHi` | हिन्दी | हिन्दी | [ ] |
| `langTa` | தமிழ் | தமிழ் | [ ] |
| `langKn` | ಕನ್ನಡ | ಕನ್ನಡ | [ ] |
| `langTe` | తెలుగు | తెలుగు | [ ] |
| `langTaComingSoon` | Tamil coming soon | तमिल जल्द आ रही है | [ ] |
| `demoControls` | Demo controls | डेमो नियंत्रण | [ ] |
| `demoControlsHide` | Hide demo controls | डेमो नियंत्रण छिपाएं | [ ] |
| `simulatedTime` | Simulated time | सिम्युलेटेड समय | [ ] |
| `advance1` | +1 day | +1 दिन | [ ] |
| `advance3` | +3 days | +3 दिन | [ ] |
| `advance7` | +7 days | +7 दिन | [ ] |
| `simulateResolve` | Simulate officer resolves | अधिकारी समाधान दिखाएं | [ ] |
| `resetDemo` | Reset demo | डेमो रीसेट करें | [ ] |
| `steps.speak` | Speak | बोलें | [ ] |
| `steps.confirm` | Confirm | पुष्टि | [ ] |
| `steps.track` | Track | ट्रैक | [ ] |
| `tapAndSpeak` | Tap and speak | टैप करें और बोलें | [ ] |
| `listening` | Listening… | सुन रहा है… | [ ] |
| `tapToStop` | Tap to stop | रोकने के लिए टैप करें | [ ] |
| `transcriptPlaceholder` | Your words will appear here… | आपके शब्द यहाँ दिखाई देंगे… | [ ] |
| `tryThese` | Or try one of these: | या इनमें से एक आज़माएं: | [ ] |
| `example1` | Pothole on Anna Nagar 5th Street | अन्ना नगर 5वीं स्ट्रीट पर गड्ढा | [ ] |
| `example2` | Garbage pile near Adyar bus stop | अड्यार बस स्टॉप के पास कचरे का ढेर | [ ] |
| `example3` | Streetlight not working in T Nagar | टी नगर में स्ट्रीटलाइट काम नहीं कर रही | [ ] |
| `typeInstead` | Type instead | लिखकर दर्ज करें | [ ] |
| `typePlaceholder` | Type your complaint, e.g. Large pothole on Anna Nagar 5th Street | अपनी शिकायत लिखें, जैसे अन्ना नगर 5वीं स्ट्रीट पर बड़ा गड्ढा | [ ] |
| `submitTyped` | Submit | जमा करें | [ ] |
| `voiceUnsupported` | Voice needs Chrome or Edge and microphone access. You can still type below. | आवाज़ के लिए Chrome या Edge और माइक्रोफ़ोन की अनुमति चाहिए। आप नीचे लिख भी सकते हैं। | [ ] |
| `micDenied` | Microphone access was denied. Allow it in your browser, or type instead. | माइक्रोफ़ोन की अनुमति अस्वीकार की गई। ब्राउज़र में अनुमति दें, या लिखकर दर्ज करें। | [ ] |
| `noSpeech` | I didn't hear anything. Tap the mic and speak a little louder. | कुछ सुनाई नहीं दिया। माइक टैप करें और थोड़ा ज़ोर से बोलें। | [ ] |
| `networkError` | Something went wrong connecting to the server. Please try again. | सर्वर से जुड़ने में समस्या हुई। कृपया पुनः प्रयास करें। | [ ] |
| `confirmTitle` | Confirm your complaint | अपनी शिकायत की पुष्टि करें | [ ] |
| `confirmCategory` | Category | श्रेणी | [ ] |
| `confirmLocation` | Location | स्थान | [ ] |
| `confirmCity` | City | शहर | [ ] |
| `confirmSeverity` | Severity | गंभीरता | [ ] |
| `severityLow` | Low | कम | [ ] |
| `severityMedium` | Medium | मध्यम | [ ] |
| `severityHigh` | High | उच्च | [ ] |
| `yourWords` | Your words | आपके शब्द | [ ] |
| `confirmRegister` | Confirm and register | पुष्टि करें और दर्ज करें | [ ] |
| `speakAgain` | Speak again | फिर से बोलें | [ ] |
| `chooseCategory` | Choose a category | श्रेणी चुनें | [ ] |
| `categoryMissing` | I couldn't tell the category. Please choose one below. | श्रेणी समझ नहीं आई। कृपया नीचे से चुनें। | [ ] |
| `locationPlaceholder` | e.g. Anna Nagar 5th Street | जैसे अन्ना नगर 5वीं स्ट्रीट | [ ] |
| `registered` | Complaint registered | शिकायत दर्ज हो गई | [ ] |
| `complaintId` | Complaint ID | शिकायत आईडी | [ ] |
| `expectedBy` | Expected resolution by | अपेक्षित समाधान | [ ] |
| `copyId` | Copy ID | आईडी कॉपी करें | [ ] |
| `copied` | Copied | कॉपी हो गया | [ ] |
| `officerLadder` | Officer Ladder | अधिकारी सीढ़ी | [ ] |
| `statusOpen` | Open | खुली | [ ] |
| `statusEscalated` | Escalated | आगे बढ़ाई गई | [ ] |
| `statusResolved` | Resolved | सुलझाई गई | [ ] |
| `overdue` | Overdue | समय-सीमा पार | [ ] |
| `level` | Level | स्तर | [ ] |
| `deadline` | Deadline | समय-सीमा | [ ] |
| `resolvedAt` | Resolved | सुलझाई गई | [ ] |
| `timeLeft` | Time left | शेष समय | [ ] |
| `level1` | Junction Engineer | जंक्शन इंजीनियर | [ ] |
| `level2` | Assistant Engineer | सहायक इंजीनियर | [ ] |
| `level3` | Executive Engineer | कार्यकारी इंजीनियर | [ ] |
| `level4` | Zonal Officer | क्षेत्रीय अधिकारी | [ ] |
| `categoryPOTHOLE` | Pothole | गड्ढा | [ ] |
| `categoryGARBAGE` | Garbage | कचरा | [ ] |
| `categorySTREETLIGHT` | Streetlight | स्ट्रीटलाइट | [ ] |
| `escalatedFrom` | Escalated from level {from} to level {to} | स्तर {from} से स्तर {to} पर आगे बढ़ाया गया | [ ] |
| `deadlineMissed` | Deadline missed at level {n} | स्तर {n} पर समय-सीमा चूक गई | [ ] |
| `myComplaints` | My complaints | मेरी शिकायतें | [ ] |
| `emptyComplaints` | No complaints yet. Tap the mic to report one. | अभी कोई शिकायत नहीं है। दर्ज करने के लिए माइक टैप करें। | [ ] |
| `openStatus` | Open status | स्थिति खोलें | [ ] |
| `back` | Back | वापस | [ ] |
| `unknownReply` | I can help you report a pothole, garbage or streetlight problem, or check a complaint status. Please try again. | मैं गड्ढे, कचरे या स्ट्रीटलाइट की समस्या दर्ज करने या शिकायत की स्थिति देखने में मदद कर सकता हूँ। कृपया पुनः प्रयास करें। | [ ] |
| `askForId` | Which complaint? Say or type its ID, for example C L 1001. | कौन-सी शिकायत? उसकी आईडी बोलें या लिखें, जैसे C L 1001। | [ ] |
| `notFound` | I could not find that complaint ID. Please check and try again. | वह शिकायत आईडी नहीं मिली। कृपया जांच कर पुनः प्रयास करें। | [ ] |
| `resolving` | Resolving… | समाधान हो रहा है… | [ ] |
| `registering` | Registering… | दर्ज हो रहा है… | [ ] |
| `loading` | Loading… | लोड हो रहा है… | [ ] |
| `nowWith` | Currently with | वर्तमान में इनके पास | [ ] |
| `backendUnavailable` | Can't reach the CivicLadder server right now. Complaints can't be registered until it is back. | अभी CivicLadder सर्वर से संपर्क नहीं हो पा रहा है। वापस आने तक शिकायत दर्ज नहीं हो सकती। | [ ] |
| `serverSlow` | The server is taking too long. Please try again in a moment. | सर्वर जवाब देने में समय ले रहा है। कृपया थोड़ी देर बाद पुनः प्रयास करें। | [ ] |
| `retry` | Retry | पुनः प्रयास | [ ] |
| `locationMissing` | Please enter the location before registering. | कृपया दर्ज करने से पहले स्थान लिखें। | [ ] |
| `registeredSpoken` | Your complaint is registered. Your complaint ID is {id}. Expected resolution by {date}. | आपकी शिकायत दर्ज हो गई है। आपकी शिकायत आईडी {id} है। अपेक्षित समाधान {date} तक है। | [ ] |
| `noTamilVoice` | No Tamil voice is installed on this device, so replies are shown as text only. You can still speak or type in Tamil. | इस डिवाइस पर तमिल आवाज़ इंस्टॉल नहीं है, इसलिए उत्तर केवल टेक्स्ट में दिखेंगे। आप अभी भी तमिल में बोल या लिख सकते हैं। | [ ] |
| `queuedSaved` | Saved on your phone, I'll send it when you're back online | आपके फ़ोन में सहेजा गया, ऑनलाइन आने पर भेज दिया जाएगा | [ ] |
| `queuedSent` | Sent. Your complaint ID is {id}. | भेज दिया गया। आपकी शिकायत आईडी {id} है। | [ ] |
| `queuedProblem` | One saved item could not be sent and was removed. | सहेजी गई एक शिकायत भेजी नहीं जा सकी और हटा दी गई। | [ ] |
| `queueFull` | Your saved list is full (20). Please reconnect to send them. | आपकी सहेजी गई सूची भर गई है (20)। भेजने के लिए कृपया इंटरनेट से जुड़ें। | [ ] |
| `waitingToSend` | Waiting to send | भेजने की प्रतीक्षा में | [ ] |
| `waitingShort` | waiting | प्रतीक्षारत | [ ] |
| `sendNow` | Send now | अभी भेजें | [ ] |
| `alreadyFiledMsg` | You already filed this complaint — it is {id}. Opening it now. | आप यह शिकायत पहले ही दर्ज कर चुके हैं — यह {id} है। अभी खोल रहा हूँ। | [ ] |
| `alreadyRegistered` | This complaint was already registered as {id}. | यह शिकायत पहले ही {id} के रूप में दर्ज थी। | [ ] |
| `filingLimit` | You've filed several complaints in the last hour. Please take a short break and try again later. | आपने पिछले एक घंटे में कई शिकायतें दर्ज की हैं। कृपया थोड़ा रुककर फिर प्रयास करें। | [ ] |
| `youAreOffline` | You're offline. Complaints you file now will be saved on your phone. | आप ऑफ़लाइन हैं। अभी दर्ज की गई शिकायतें आपके फ़ोन में सहेजी जाएंगी। | [ ] |
| `serverWaking` | Server is waking up, retrying in {s}s | सर्वर चालू हो रहा है, {s} सेकंड में पुनः प्रयास | [ ] |
| `newVersion` | New version available — tap to refresh | नया संस्करण उपलब्ध है — रीफ़्रेश करने के लिए टैप करें | [ ] |
| `errorTitle` | Something went wrong | कुछ गलत हो गया | [ ] |
| `errorBody` | Sorry, the app hit an unexpected problem. Anything you saved offline is still safe on your phone. | क्षमा करें, ऐप में अनपेक्षित समस्या आ गई। ऑफ़लाइन सहेजी गई सभी शिकायतें आपके फ़ोन में सुरक्षित हैं। | [ ] |
| `errorReload` | Reload | रीलोड करें | [ ] |
| `followUpAsk` | Shall I file the {category} problem too, at the same location? | क्या मैं इसी स्थान पर {category} की समस्या भी दर्ज कर दूँ? | [ ] |
| `followUpYes` | Yes, file it too | हाँ, इसे भी दर्ज करें | [ ] |
| `followUpNo` | No, thanks | नहीं, धन्यवाद | [ ] |
| `gpsUseMyLocation` | Use my location | मेरा स्थान उपयोग करें | [ ] |
| `gpsLocating` | Finding you… | आपका स्थान खोजा जा रहा है… | [ ] |
| `gpsFound` | Using {area} | {area} का उपयोग हो रहा है | [ ] |
| `gpsOutOfRange` | You seem to be outside the areas we know — the location box is unchanged. | आप हमारे ज्ञात क्षेत्रों से बाहर लगते हैं — स्थान बॉक्स नहीं बदला गया। | [ ] |
| `gpsDenied` | Location permission was denied. Type the street or area instead. | स्थान की अनुमति अस्वीकार की गई। इसके बजाय गली या क्षेत्र लिखें। | [ ] |
| `gpsTimeout` | We couldn't get your location in time. Type the street or area instead. | समय पर आपका स्थान नहीं मिल सका। इसके बजाय गली या क्षेत्र लिखें। | [ ] |
| `gpsUnavailable` | Location isn't available on this device. Type the street or area instead. | इस डिवाइस पर स्थान उपलब्ध नहीं है। इसके बजाय गली या क्षेत्र लिखें। | [ ] |
| `hf.welcome` | Hands-free is on. Tell me the problem and where it is. Say stop at any time to leave. | हैंड्स-फ़्री चालू है। समस्या और वह कहाँ है बताएं। बाहर निकलने के लिए कभी भी रुकें कहें। | [ ] |
| `hf.verifyAsk` | Your complaint {id} was marked resolved. Was it fixed? Say yes or no. | आपकी शिकायत {id} को सुलझा हुआ चिह्नित किया गया था। क्या यह ठीक हो गई? हाँ या नहीं कहें। | [ ] |
| `hf.micNeeded` | I need microphone access. Switching back to tap mode. | मुझे माइक्रोफ़ोन की अनुमति चाहिए। टैप मोड पर वापस जा रहा हूँ। | [ ] |
| `hf.networkLost` | Speech recognition needs the internet and I lost it. Switching to tap mode. | वॉइस पहचान के लिए इंटरनेट चाहिए और संपर्क टूट गया। टैप मोड पर वापस जा रहा हूँ। | [ ] |
| `hf.silence` | I can't hear anything, so I'm switching back to tap mode. | मुझे कुछ सुनाई नहीं दे रहा, इसलिए टैप मोड पर वापस जा रहा हूँ। | [ ] |
| `hf.promptConfirm` | Say confirm, cancel, or what to change. | पुष्टि, रद्द या क्या बदलना है कहें। | [ ] |
| `hf.promptVerify` | Was it fixed? Say yes or no. | क्या यह ठीक हो गई? हाँ या नहीं कहें। | [ ] |
| `hf.promptLocation` | Where is it? | यह कहाँ है? | [ ] |
| `hf.nothingHeard` | I didn't hear anything. Tell me the problem and where it is. | कुछ सुनाई नहीं दिया। समस्या और वह कहाँ है बताएं। | [ ] |
| `hf.exit` | Okay, leaving hands-free. | ठीक है, हैंड्स-फ़्री बंद कर रहा हूँ। | [ ] |
| `hf.serverFail` | I can't reach the server. Switching to tap mode. | सर्वर से संपर्क नहीं हो पा रहा। टैप मोड पर वापस जा रहा हूँ। | [ ] |
| `hf.serverRetry` | Sorry, I couldn't reach the server. Please say that again. | क्षमा करें, सर्वर से संपर्क नहीं हो सका। कृपया फिर से कहें। | [ ] |
| `hf.whichId` | Which complaint? Say the ID, for example C L 1 0 0 1. | कौन-सी शिकायत? आईडी बोलें, जैसे सी एल 1 0 0 1। | [ ] |
| `hf.notFoundReply` | I could not find that complaint. | मुझे वह शिकायत नहीं मिली। | [ ] |
| `hf.notUnderstood` | I can report a pothole, garbage or a streetlight problem, or check a status. What is the problem? | मैं गड्ढे, कचरे या स्ट्रीटलाइट की समस्या दर्ज कर सकता हूँ या स्थिति जांच सकता हूँ। समस्या क्या है? | [ ] |
| `hf.gotCategoryWhere` | Got it, a {category}. Where is it? | समझ गया, {category}। यह कहाँ है? | [ ] |
| `hf.cancelled` | Cancelled. Tell me another problem whenever you like. | रद्द किया गया। जब चाहें कोई अन्य समस्या बताएं। | [ ] |
| `hf.askLocation` | Where is the problem? Say the street or area. | समस्या कहाँ है? गली या क्षेत्र का नाम बोलें। | [ ] |
| `hf.badLocation` | Sorry, I didn't get the place. Say the street or area, for example Anna Nagar 5th Street. | क्षमा करें, स्थान समझ नहीं आया। गली या क्षेत्र बोलें, जैसे अन्ना नगर 5वीं स्ट्रीट। | [ ] |
| `hf.fixedThanks` | Thank you. I have marked it fixed and closed. | धन्यवाद। मैंने इसे ठीक और बंद चिह्नित कर दिया है। | [ ] |
| `hf.reopened` | Sorry about that. I have reopened it and reset the deadline so it is not forgotten. | इसके लिए खेद है। मैंने इसे फिर से खोल दिया है और समय-सीमा रीसेट कर दी है ताकि यह भूली न जाए। | [ ] |
| `hf.verifySaveFail` | I could not save that. Please try again from the screen. | मैं इसे सहेज नहीं सका। कृपया स्क्रीन से फिर प्रयास करें। | [ ] |
| `hf.tellAnother` | Tell me another problem, or say stop. | कोई अन्य समस्या बताएं, या रुकें कहें। | [ ] |
| `hf.verifyYesNo` | Please say yes if it was fixed, or no if it was not. | कृपया ठीक हो गई हो तो हाँ कहें, या नहीं हुई हो तो नहीं कहें। | [ ] |
| `hf.needLocation` | I still need the location. Where is it? | मुझे अभी भी स्थान चाहिए। यह कहाँ है? | [ ] |
| `hf.registered` | Registered. Your complaint ID is {id}. I will track it for you. Tell me another problem, ask for your list, or say stop. | दर्ज हो गई। आपकी शिकायत आईडी {id} है। मैं इसे ट्रैक करूँगा। कोई अन्य समस्या बताएं, अपनी सूची मांगें, या रुकें कहें। | [ ] |
| `hf.registerFail` | Sorry, I couldn't register it. Please tap the confirm button, or say confirm again. | क्षमा करें, दर्ज नहीं हो सका। कृपया पुष्टि बटन दबाएं, या फिर से पुष्टि कहें। | [ ] |
| `hf.nothingToSupport` | There is nothing nearby to support. Say confirm to file it. | समर्थन करने के लिए पास में कोई शिकायत नहीं है। दर्ज करने के लिए पुष्टि कहें। | [ ] |
| `hf.supported` | Done. I added your voice to {id}. It now gets higher priority. Tell me another problem, or say stop. | हो गया। मैंने {id} में आपकी आवाज़ जोड़ दी है। अब इसे उच्च प्राथमिकता मिलेगी। कोई अन्य समस्या बताएं, या रुकें कहें। | [ ] |
| `hf.supportFail` | I couldn't add your voice. Please try again. | मैं आपकी आवाज़ नहीं जोड़ सका। कृपया पुनः प्रयास करें। | [ ] |
| `hf.locChanged` | Location changed. | स्थान बदल दिया गया। | [ ] |
| `hf.catChanged` | Category changed. | श्रेणी बदल दी गई। | [ ] |
| `hf.sevChanged` | Severity changed. | गंभीरता बदल दी गई। | [ ] |
| `hf.confirmHint` | Say confirm to file it, cancel to discard, or tell me what to change, like change location to Adyar. | दर्ज करने के लिए पुष्टि, हटाने के लिए रद्द, या क्या बदलना है बताएं, जैसे स्थान अड्यार करें। | [ ] |
| `hf.clarifyCategory` | Is it a pothole, garbage or a streetlight problem? | क्या यह गड्ढे, कचरे या स्ट्रीटलाइट की समस्या है? | [ ] |
| `hf.clarifyFail` | Sorry, I still didn't get the category. Please use the buttons on the screen. | क्षमा करें, मुझे अभी भी श्रेणी समझ नहीं आई। कृपया स्क्रीन पर दिए बटन उपयोग करें। | [ ] |
| `hf.followUpAsk` | Shall I file the {category} too, at the same location? | क्या मैं इसी स्थान पर {category} भी दर्ज कर दूँ? | [ ] |
| `hf.problemAt` | {category} at {where}, {severity} severity. | {where} पर {category}, {severity} गंभीरता। | [ ] |
| `hf.alsoMentioned` | You also mentioned {also}. Report that next. | आपने {also} का भी उल्लेख किया। उसे अगला दर्ज करें। | [ ] |
| `hf.gpsUseMyLocation` | Use my location | मेरा स्थान उपयोग करें | [ ] |
| `hf.gpsLocating` | Finding you… | आपका स्थान खोजा जा रहा है… | [ ] |
| `hf.gpsFound` | Using {area} | {area} का उपयोग हो रहा है | [ ] |
| `hf.gpsOutOfRange` | You seem to be outside the areas we know — the location box is unchanged. | आप हमारे ज्ञात क्षेत्रों से बाहर लगते हैं — स्थान बॉक्स नहीं बदला गया। | [ ] |
| `hf.gpsDenied` | Location permission was denied. Type the street or area instead. | स्थान की अनुमति अस्वीकार की गई। इसके बजाय गली या क्षेत्र लिखें। | [ ] |
| `hf.gpsTimeout` | We couldn't get your location in time. Type the street or area instead. | समय पर आपका स्थान नहीं मिल सका। इसके बजाय गली या क्षेत्र लिखें। | [ ] |
| `hf.gpsUnavailable` | Location isn't available on this device. Type the street or area instead. | इस डिवाइस पर स्थान उपलब्ध नहीं है। इसके बजाय गली या क्षेत्र लिखें। | [ ] |
| `hf.gpsChecking` | One moment, I am finding where you are. | एक क्षण, मैं पता लगा रहा हूँ कि आप कहाँ हैं। | [ ] |
| `hf.gpsHere` | right here | यहीं पास में | [ ] |
| `hf.gpsNearby` | about {m} metres away | लगभग {m} मीटर दूर | [ ] |
| `hf.gpsKm` | about {km} kilometres away | लगभग {km} किलोमीटर दूर | [ ] |
| `hf.severityLOW` | low | कम | [ ] |
| `hf.severityMEDIUM` | medium | मध्यम | [ ] |
| `hf.severityHIGH` | high | उच्च | [ ] |
| `hf.dupOne` | 1 person has already reported this nearby. Say add my voice to support it, or confirm to file a new one. | 1 व्यक्ति ने पहले ही पास में इसकी सूचना दी है। समर्थन के लिए मेरी आवाज़ जोड़ें कहें, या नई दर्ज करने के लिए पुष्टि कहें। | [ ] |
| `hf.dupMany` | {n} people have already reported this nearby. Say add my voice to support it, or confirm to file a new one. | {n} लोगों ने पहले ही पास में इसकी सूचना दी है। समर्थन के लिए मेरी आवाज़ जोड़ें कहें, या नई दर्ज करने के लिए पुष्टि कहें। | [ ] |
| `hf.sayConfirmOrChange` | Say confirm, or tell me what to change. | पुष्टि कहें, या बताएं क्या बदलना है। | [ ] |
| `hf.listNone` | You have no complaints yet. | अभी आपकी कोई शिकायत नहीं है। | [ ] |
| `hf.listIntro` | You have {n} {plural}. | आपकी {n} {plural} हैं। | [ ] |
| `hf.complaintOne` | complaint | शिकायत | [ ] |
| `hf.complaintMany` | complaints | शिकायतें | [ ] |
| `hf.itemResolved` | resolved | सुलझाई गई | [ ] |
| `hf.itemLevel` | with level {n} of 4 | 4 में से स्तर {n} पर | [ ] |
| `hf.spokenPOTHOLE` | pothole | गड्ढा | [ ] |
| `hf.spokenGARBAGE` | garbage problem | कचरे की समस्या | [ ] |
| `hf.spokenSTREETLIGHT` | streetlight problem | स्ट्रीटलाइट की समस्या | [ ] |
| `hf.taUnavailable` | Hands-free needs a Tamil voice installed on this device for Tamil. It is on in English — switch the language to English to use it. | तमिल में हैंड्स-फ़्री के लिए इस डिवाइस पर तमिल आवाज़ इंस्टॉल होनी चाहिए। यह अंग्रेज़ी में चालू है — उपयोग करने के लिए भाषा अंग्रेज़ी करें। | [ ] |

## Kannada (`src/i18n/kn.json`)

| Key | English | Draft (kn) | Reviewed |
| --- | --- | --- | --- |
| `appName` | CivicLadder | CivicLadder | [ ] |
| `tagline` | Speak. Track. Escalate. | ಮಾತನಾಡಿ. ಟ್ರ್ಯಾಕ್ ಮಾಡಿ. ಮೇಲ್ಮನವಿ ಮಾಡಿ. | [ ] |
| `langEn` | English | English | [ ] |
| `langHi` | हिन्दी | हिन्दी | [ ] |
| `langTa` | தமிழ் | தமிழ் | [ ] |
| `langKn` | ಕನ್ನಡ | ಕನ್ನಡ | [ ] |
| `langTe` | తెలుగు | తెలుగు | [ ] |
| `langTaComingSoon` | Tamil coming soon | ತಮಿಳು ಶೀಘ್ರದಲ್ಲೇ | [ ] |
| `demoControls` | Demo controls | ಡೆಮೊ ನಿಯಂತ್ರಣಗಳು | [ ] |
| `demoControlsHide` | Hide demo controls | ಡೆಮೊ ನಿಯಂತ್ರಣಗಳನ್ನು ಮರೆಮಾಡಿ | [ ] |
| `simulatedTime` | Simulated time | ಸಿಮ್ಯುಲೇಟೆಡ್ ಸಮಯ | [ ] |
| `advance1` | +1 day | +1 ದಿನ | [ ] |
| `advance3` | +3 days | +3 ದಿನಗಳು | [ ] |
| `advance7` | +7 days | +7 ದಿನಗಳು | [ ] |
| `simulateResolve` | Simulate officer resolves | ಅಧಿಕಾರಿ ಪರಿಹರಿಸಿದಂತೆ ತೋರಿಸಿ | [ ] |
| `resetDemo` | Reset demo | ಡೆಮೊ ಮರುಹೊಂದಿಸಿ | [ ] |
| `steps.speak` | Speak | ಮಾತು | [ ] |
| `steps.confirm` | Confirm | ಖಚಿತ | [ ] |
| `steps.track` | Track | ಟ್ರ್ಯಾಕ್ | [ ] |
| `tapAndSpeak` | Tap and speak | ಟ್ಯಾಪ್ ಮಾಡಿ ಮಾತನಾಡಿ | [ ] |
| `listening` | Listening… | ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದೆ… | [ ] |
| `tapToStop` | Tap to stop | ನಿಲ್ಲಿಸಲು ಟ್ಯಾಪ್ ಮಾಡಿ | [ ] |
| `transcriptPlaceholder` | Your words will appear here… | ನಿಮ್ಮ ಮಾತುಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ… | [ ] |
| `tryThese` | Or try one of these: | ಅಥವಾ ಇವುಗಳಲ್ಲಿ ಒಂದನ್ನು ಪ್ರಯತ್ನಿಸಿ: | [ ] |
| `example1` | Pothole on Anna Nagar 5th Street | ಅಣ್ಣಾ ನಗರ 5ನೇ ಬೀದಿಯಲ್ಲಿ ಗುಂಡಿ | [ ] |
| `example2` | Garbage pile near Adyar bus stop | ಅಡ್ಯಾರ್ ಬಸ್ ನಿಲ್ದಾಣದ ಬಳಿ ಕಸದ ರಾಶಿ | [ ] |
| `example3` | Streetlight not working in T Nagar | ಟಿ ನಗರದಲ್ಲಿ ಬೀದಿ ದೀಪ ಕೆಲಸ ಮಾಡುತ್ತಿಲ್ಲ | [ ] |
| `typeInstead` | Type instead | ಟೈಪ್ ಮಾಡಿ | [ ] |
| `typePlaceholder` | Type your complaint, e.g. Large pothole on Anna Nagar 5th Street | ನಿಮ್ಮ ದೂರನ್ನು ಟೈಪ್ ಮಾಡಿ, ಉದಾ. ಅಣ್ಣಾ ನಗರ 5ನೇ ಬೀದಿಯಲ್ಲಿ ದೊಡ್ಡ ಗುಂಡಿ | [ ] |
| `submitTyped` | Submit | ಸಲ್ಲಿಸಿ | [ ] |
| `voiceUnsupported` | Voice needs Chrome or Edge and microphone access. You can still type below. | ಧ್ವನಿಗಾಗಿ Chrome ಅಥವಾ Edge ಮತ್ತು ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ಅಗತ್ಯ. ನೀವು ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಬಹುದು. | [ ] |
| `micDenied` | Microphone access was denied. Allow it in your browser, or type instead. | ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಅನುಮತಿಸಿ, ಅಥವಾ ಟೈಪ್ ಮಾಡಿ. | [ ] |
| `noSpeech` | I didn't hear anything. Tap the mic and speak a little louder. | ಏನೂ ಕೇಳಿಸಲಿಲ್ಲ. ಮೈಕ್ ಟ್ಯಾಪ್ ಮಾಡಿ ಸ್ವಲ್ಪ ಜೋರಾಗಿ ಮಾತನಾಡಿ. | [ ] |
| `networkError` | Something went wrong connecting to the server. Please try again. | ಸರ್ವರ್‌ಗೆ ಸಂಪರ್ಕಿಸಲು ತೊಂದರೆಯಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. | [ ] |
| `confirmTitle` | Confirm your complaint | ನಿಮ್ಮ ದೂರನ್ನು ಖಚಿತಪಡಿಸಿ | [ ] |
| `confirmCategory` | Category | ವರ್ಗ | [ ] |
| `confirmLocation` | Location | ಸ್ಥಳ | [ ] |
| `confirmCity` | City | ನಗರ | [ ] |
| `confirmSeverity` | Severity | ತೀವ್ರತೆ | [ ] |
| `severityLow` | Low | ಕಡಿಮೆ | [ ] |
| `severityMedium` | Medium | ಮಧ್ಯಮ | [ ] |
| `severityHigh` | High | ಹೆಚ್ಚು | [ ] |
| `yourWords` | Your words | ನಿಮ್ಮ ಮಾತುಗಳು | [ ] |
| `confirmRegister` | Confirm and register | ಖಚಿತಪಡಿಸಿ ನೋಂದಾಯಿಸಿ | [ ] |
| `speakAgain` | Speak again | ಮತ್ತೆ ಮಾತನಾಡಿ | [ ] |
| `chooseCategory` | Choose a category | ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ | [ ] |
| `categoryMissing` | I couldn't tell the category. Please choose one below. | ವರ್ಗವನ್ನು ಗುರುತಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಕೆಳಗಿನಿಂದ ಆಯ್ಕೆಮಾಡಿ. | [ ] |
| `locationPlaceholder` | e.g. Anna Nagar 5th Street | ಉದಾ. ಅಣ್ಣಾ ನಗರ 5ನೇ ಬೀದಿ | [ ] |
| `registered` | Complaint registered | ದೂರು ನೋಂದಾಯಿಸಲಾಗಿದೆ | [ ] |
| `complaintId` | Complaint ID | ದೂರು ಸಂಖ್ಯೆ | [ ] |
| `expectedBy` | Expected resolution by | ನಿರೀಕ್ಷಿತ ಪರಿಹಾರ | [ ] |
| `copyId` | Copy ID | ಸಂಖ್ಯೆ ನಕಲಿಸಿ | [ ] |
| `copied` | Copied | ನಕಲಿಸಲಾಗಿದೆ | [ ] |
| `officerLadder` | Officer Ladder | ಅಧಿಕಾರಿ ಶ್ರೇಣಿ | [ ] |
| `statusOpen` | Open | ತೆರೆದಿದೆ | [ ] |
| `statusEscalated` | Escalated | ಮೇಲ್ಮಟ್ಟಕ್ಕೆ | [ ] |
| `statusResolved` | Resolved | ಪರಿಹರಿಸಲಾಗಿದೆ | [ ] |
| `overdue` | Overdue | ಅವಧಿ ಮೀರಿದೆ | [ ] |
| `level` | Level | ಹಂತ | [ ] |
| `deadline` | Deadline | ಕೊನೆಯ ದಿನಾಂಕ | [ ] |
| `resolvedAt` | Resolved | ಪರಿಹರಿಸಲಾಗಿದೆ | [ ] |
| `timeLeft` | Time left | ಉಳಿದ ಸಮಯ | [ ] |
| `level1` | Junction Engineer | ಜಂಕ್ಷನ್ ಇಂಜಿನಿಯರ್ | [ ] |
| `level2` | Assistant Engineer | ಸಹಾಯಕ ಇಂಜಿನಿಯರ್ | [ ] |
| `level3` | Executive Engineer | ಕಾರ್ಯನಿರ್ವಾಹಕ ಇಂಜಿನಿಯರ್ | [ ] |
| `level4` | Zonal Officer | ವಲಯ ಅಧಿಕಾರಿ | [ ] |
| `categoryPOTHOLE` | Pothole | ಗುಂಡಿ | [ ] |
| `categoryGARBAGE` | Garbage | ಕಸ | [ ] |
| `categorySTREETLIGHT` | Streetlight | ಬೀದಿ ದೀಪ | [ ] |
| `escalatedFrom` | Escalated from level {from} to level {to} | ಹಂತ {from} ರಿಂದ ಹಂತ {to} ಕ್ಕೆ ಮೇಲ್ಮಟ್ಟಕ್ಕೆ ಏರಿಸಲಾಗಿದೆ | [ ] |
| `deadlineMissed` | Deadline missed at level {n} | ಹಂತ {n} ರಲ್ಲಿ ಅವಧಿ ಮೀರಿದೆ | [ ] |
| `myComplaints` | My complaints | ನನ್ನ ದೂರುಗಳು | [ ] |
| `emptyComplaints` | No complaints yet. Tap the mic to report one. | ಇನ್ನೂ ಯಾವುದೇ ದೂರುಗಳಿಲ್ಲ. ದೂರು ನೀಡಲು ಮೈಕ್ ಟ್ಯಾಪ್ ಮಾಡಿ. | [ ] |
| `openStatus` | Open status | ಸ್ಥಿತಿ ತೆರೆಯಿರಿ | [ ] |
| `back` | Back | ಹಿಂದೆ | [ ] |
| `unknownReply` | I can help you report a pothole, garbage or streetlight problem, or check a complaint status. Please try again. | ಗುಂಡಿ, ಕಸ ಅಥವಾ ಬೀದಿ ದೀಪದ ಸಮಸ್ಯೆ ದಾಖಲಿಸಲು ಅಥವಾ ದೂರಿನ ಸ್ಥಿತಿ ನೋಡಲು ನಾನು ಸಹಾಯ ಮಾಡಬಲ್ಲೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. | [ ] |
| `askForId` | Which complaint? Say or type its ID, for example C L 1001. | ಯಾವ ದೂರು? ಅದರ ಸಂಖ್ಯೆಯನ್ನು ಹೇಳಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ, ಉದಾ. C L 1001. | [ ] |
| `notFound` | I could not find that complaint ID. Please check and try again. | ಆ ದೂರು ಸಂಖ್ಯೆ ಸಿಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. | [ ] |
| `resolving` | Resolving… | ಪರಿಹರಿಸಲಾಗುತ್ತಿದೆ… | [ ] |
| `registering` | Registering… | ನೋಂದಾಯಿಸಲಾಗುತ್ತಿದೆ… | [ ] |
| `loading` | Loading… | ಲೋಡ್ ಆಗುತ್ತಿದೆ… | [ ] |
| `nowWith` | Currently with | ಪ್ರಸ್ತುತ ಇವರ ಬಳಿ | [ ] |
| `backendUnavailable` | Can't reach the CivicLadder server right now. Complaints can't be registered until it is back. | ಈಗ CivicLadder ಸರ್ವರ್ ತಲುಪಲು ಸಾಧ್ಯವಾಗುತ್ತಿಲ್ಲ. ಅದು ಮರಳುವವರೆಗೆ ದೂರುಗಳನ್ನು ನೋಂದಾಯಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ. | [ ] |
| `serverSlow` | The server is taking too long. Please try again in a moment. | ಸರ್ವರ್ ಪ್ರತಿಕ್ರಿಯಿಸಲು ಹೆಚ್ಚು ಸಮಯ ತೆಗೆದುಕೊಳ್ಳುತ್ತಿದೆ. ದಯವಿಟ್ಟು ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. | [ ] |
| `retry` | Retry | ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ | [ ] |
| `locationMissing` | Please enter the location before registering. | ನೋಂದಾಯಿಸುವ ಮೊದಲು ದಯವಿಟ್ಟು ಸ್ಥಳವನ್ನು ನಮೂದಿಸಿ. | [ ] |
| `registeredSpoken` | Your complaint is registered. Your complaint ID is {id}. Expected resolution by {date}. | ನಿಮ್ಮ ದೂರು ನೋಂದಾಯಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ದೂರು ಸಂಖ್ಯೆ {id}. ನಿರೀಕ್ಷಿತ ಪರಿಹಾರ {date}. | [ ] |
| `noTamilVoice` | No Tamil voice is installed on this device, so replies are shown as text only. You can still speak or type in Tamil. | ಈ ಸಾಧನದಲ್ಲಿ ತಮಿಳು ಧ್ವನಿ ಇನ್‌ಸ್ಟಾಲ್ ಆಗಿಲ್ಲ, ಆದ್ದರಿಂದ ಉತ್ತರಗಳನ್ನು ಪಠ್ಯವಾಗಿ ಮಾತ್ರ ತೋರಿಸಲಾಗುತ್ತದೆ. ನೀವು ಇನ್ನೂ ತಮಿಳಿನಲ್ಲಿ ಮಾತನಾಡಬಹುದು ಅಥವಾ ಟೈಪ್ ಮಾಡಬಹುದು. | [ ] |
| `queuedSaved` | Saved on your phone, I'll send it when you're back online | ನಿಮ್ಮ ಫೋನಿನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ, ನೀವು ಆನ್‌ಲೈನ್‌ಗೆ ಬಂದಾಗ ಕಳುಹಿಸುತ್ತೇನೆ | [ ] |
| `queuedSent` | Sent. Your complaint ID is {id}. | ಕಳುಹಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ದೂರು ಸಂಖ್ಯೆ {id}. | [ ] |
| `queuedProblem` | One saved item could not be sent and was removed. | ಉಳಿಸಿದ ಒಂದು ದೂರನ್ನು ಕಳುಹಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ ಮತ್ತು ಅದನ್ನು ತೆಗೆದುಹಾಕಲಾಗಿದೆ. | [ ] |
| `queueFull` | Your saved list is full (20). Please reconnect to send them. | ನಿಮ್ಮ ಉಳಿಸಿದ ಪಟ್ಟಿ ತುಂಬಿದೆ (20). ಕಳುಹಿಸಲು ದಯವಿಟ್ಟು ಇಂಟರ್ನೆಟ್‌ಗೆ ಸಂಪರ್ಕಿಸಿ. | [ ] |
| `waitingToSend` | Waiting to send | ಕಳುಹಿಸಲು ಕಾಯುತ್ತಿದೆ | [ ] |
| `waitingShort` | waiting | ಕಾಯುತ್ತಿದೆ | [ ] |
| `sendNow` | Send now | ಈಗ ಕಳುಹಿಸಿ | [ ] |
| `alreadyFiledMsg` | You already filed this complaint — it is {id}. Opening it now. | ನೀವು ಈಗಾಗಲೇ ಈ ದೂರನ್ನು ದಾಖಲಿಸಿದ್ದೀರಿ — ಅದು {id}. ಈಗ ತೆರೆಯುತ್ತಿದ್ದೇನೆ. | [ ] |
| `alreadyRegistered` | This complaint was already registered as {id}. | ಈ ದೂರು ಈಗಾಗಲೇ {id} ಆಗಿ ನೋಂದಾಯಿಸಲ್ಪಟ್ಟಿದೆ. | [ ] |
| `filingLimit` | You've filed several complaints in the last hour. Please take a short break and try again later. | ಕಳೆದ ಒಂದು ಗಂಟೆಯಲ್ಲಿ ನೀವು ಹಲವು ದೂರುಗಳನ್ನು ದಾಖಲಿಸಿದ್ದೀರಿ. ದಯವಿಟ್ಟು ಸ್ವಲ್ಪ ವಿರಾಮ ತೆಗೆದುಕೊಂಡು ನಂತರ ಪ್ರಯತ್ನಿಸಿ. | [ ] |
| `youAreOffline` | You're offline. Complaints you file now will be saved on your phone. | ನೀವು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿದ್ದೀರಿ. ಈಗ ದಾಖಲಿಸುವ ದೂರುಗಳನ್ನು ನಿಮ್ಮ ಫೋನಿನಲ್ಲಿ ಉಳಿಸಲಾಗುತ್ತದೆ. | [ ] |
| `serverWaking` | Server is waking up, retrying in {s}s | ಸರ್ವರ್ ಆರಂಭವಾಗುತ್ತಿದೆ, {s} ಸೆಕೆಂಡುಗಳಲ್ಲಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಲಾಗುತ್ತಿದೆ | [ ] |
| `newVersion` | New version available — tap to refresh | ಹೊಸ ಆವೃತ್ತಿ ಲಭ್ಯವಿದೆ — ರಿಫ್ರೆಶ್ ಮಾಡಲು ಟ್ಯಾಪ್ ಮಾಡಿ | [ ] |
| `errorTitle` | Something went wrong | ಏನೋ ತಪ್ಪಾಗಿದೆ | [ ] |
| `errorBody` | Sorry, the app hit an unexpected problem. Anything you saved offline is still safe on your phone. | ಕ್ಷಮಿಸಿ, ಆ್ಯಪ್‌ನಲ್ಲಿ ಅನಿರೀಕ್ಷಿತ ಸಮಸ್ಯೆ ಎದುರಾಗಿದೆ. ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ನೀವು ಉಳಿಸಿದ್ದು ನಿಮ್ಮ ಫೋನಿನಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿದೆ. | [ ] |
| `errorReload` | Reload | ಮತ್ತೆ ಲೋಡ್ ಮಾಡಿ | [ ] |
| `followUpAsk` | Shall I file the {category} problem too, at the same location? | ಅದೇ ಸ್ಥಳದಲ್ಲಿ {category} ಸಮಸ್ಯೆಯನ್ನೂ ದಾಖಲಿಸಲೇ? | [ ] |
| `followUpYes` | Yes, file it too | ಹೌದು, ಅದನ್ನೂ ದಾಖಲಿಸಿ | [ ] |
| `followUpNo` | No, thanks | ಬೇಡ, ಧನ್ಯವಾದಗಳು | [ ] |
| `gpsUseMyLocation` | Use my location | ನನ್ನ ಸ್ಥಳವನ್ನು ಬಳಸಿ | [ ] |
| `gpsLocating` | Finding you… | ನಿಮ್ಮನ್ನು ಹುಡುಕುತ್ತಿದೆ… | [ ] |
| `gpsFound` | Using {area} | {area} ಬಳಸಲಾಗುತ್ತಿದೆ | [ ] |
| `gpsOutOfRange` | You seem to be outside the areas we know — the location box is unchanged. | ನಾವು ತಿಳಿದಿರುವ ಪ್ರದೇಶಗಳಿಂದ ನೀವು ಹೊರಗಿರುವಂತೆ ತೋರುತ್ತಿದೆ — ಸ್ಥಳ ಪೆಟ್ಟಿಗೆ ಬದಲಾಗಿಲ್ಲ. | [ ] |
| `gpsDenied` | Location permission was denied. Type the street or area instead. | ಸ್ಥಳದ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ಬದಲಿಗೆ ಬೀದಿ ಅಥವಾ ಪ್ರದೇಶವನ್ನು ಟೈಪ್ ಮಾಡಿ. | [ ] |
| `gpsTimeout` | We couldn't get your location in time. Type the street or area instead. | ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ನಿಮ್ಮ ಸ್ಥಳ ಸಿಗಲಿಲ್ಲ. ಬದಲಿಗೆ ಬೀದಿ ಅಥವಾ ಪ್ರದೇಶವನ್ನು ಟೈಪ್ ಮಾಡಿ. | [ ] |
| `gpsUnavailable` | Location isn't available on this device. Type the street or area instead. | ಈ ಸಾಧನದಲ್ಲಿ ಸ್ಥಳ ಲಭ್ಯವಿಲ್ಲ. ಬದಲಿಗೆ ಬೀದಿ ಅಥವಾ ಪ್ರದೇಶವನ್ನು ಟೈಪ್ ಮಾಡಿ. | [ ] |
| `hf.welcome` | Hands-free is on. Tell me the problem and where it is. Say stop at any time to leave. | ಹ್ಯಾಂಡ್ಸ್-ಫ್ರೀ ಆನ್ ಆಗಿದೆ. ಸಮಸ್ಯೆ ಮತ್ತು ಅದು ಎಲ್ಲಿದೆ ಎಂದು ಹೇಳಿ. ಹೊರಬರಲು ಯಾವಾಗ ಬೇಕಾದರೂ ನಿಲ್ಲಿಸು ಎಂದು ಹೇಳಿ. | [ ] |
| `hf.verifyAsk` | Your complaint {id} was marked resolved. Was it fixed? Say yes or no. | ನಿಮ್ಮ ದೂರು {id} ಪರಿಹರಿಸಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಲಾಗಿದೆ. ಅದು ಸರಿಹೋಗಿದೆಯೇ? ಹೌದು ಅಥವಾ ಇಲ್ಲ ಎಂದು ಹೇಳಿ. | [ ] |
| `hf.micNeeded` | I need microphone access. Switching back to tap mode. | ನನಗೆ ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ಬೇಕು. ಟ್ಯಾಪ್ ಮೋಡ್‌ಗೆ ಹಿಂತಿರುಗುತ್ತಿದ್ದೇನೆ. | [ ] |
| `hf.networkLost` | Speech recognition needs the internet and I lost it. Switching to tap mode. | ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆಗೆ ಇಂಟರ್ನೆಟ್ ಬೇಕು ಮತ್ತು ಸಂಪರ್ಕ ಕಡಿತಗೊಂಡಿದೆ. ಟ್ಯಾಪ್ ಮೋಡ್‌ಗೆ ಹಿಂತಿರುಗುತ್ತಿದ್ದೇನೆ. | [ ] |
| `hf.silence` | I can't hear anything, so I'm switching back to tap mode. | ನನಗೆ ಏನೂ ಕೇಳಿಸುತ್ತಿಲ್ಲ, ಆದ್ದರಿಂದ ಟ್ಯಾಪ್ ಮೋಡ್‌ಗೆ ಹಿಂತಿರುಗುತ್ತಿದ್ದೇನೆ. | [ ] |
| `hf.promptConfirm` | Say confirm, cancel, or what to change. | ಖಚಿತ, ರದ್ದು, ಅಥವಾ ಏನು ಬದಲಾಯಿಸಬೇಕು ಎಂದು ಹೇಳಿ. | [ ] |
| `hf.promptVerify` | Was it fixed? Say yes or no. | ಅದು ಸರಿಹೋಗಿದೆಯೇ? ಹೌದು ಅಥವಾ ಇಲ್ಲ ಎಂದು ಹೇಳಿ. | [ ] |
| `hf.promptLocation` | Where is it? | ಅದು ಎಲ್ಲಿದೆ? | [ ] |
| `hf.nothingHeard` | I didn't hear anything. Tell me the problem and where it is. | ಏನೂ ಕೇಳಿಸಲಿಲ್ಲ. ಸಮಸ್ಯೆ ಮತ್ತು ಅದು ಎಲ್ಲಿದೆ ಎಂದು ಹೇಳಿ. | [ ] |
| `hf.exit` | Okay, leaving hands-free. | ಸರಿ, ಹ್ಯಾಂಡ್ಸ್-ಫ್ರೀ ಮೋಡ್‌ನಿಂದ ಹೊರಬರುತ್ತಿದ್ದೇನೆ. | [ ] |
| `hf.serverFail` | I can't reach the server. Switching to tap mode. | ಸರ್ವರ್ ತಲುಪಲು ಸಾಧ್ಯವಾಗುತ್ತಿಲ್ಲ. ಟ್ಯಾಪ್ ಮೋಡ್‌ಗೆ ಹಿಂತಿರುಗುತ್ತಿದ್ದೇನೆ. | [ ] |
| `hf.serverRetry` | Sorry, I couldn't reach the server. Please say that again. | ಕ್ಷಮಿಸಿ, ಸರ್ವರ್ ತಲುಪಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಹೇಳಿ. | [ ] |
| `hf.whichId` | Which complaint? Say the ID, for example C L 1 0 0 1. | ಯಾವ ದೂರು? ಸಂಖ್ಯೆಯನ್ನು ಹೇಳಿ, ಉದಾ. ಸಿ ಎಲ್ 1 0 0 1. | [ ] |
| `hf.notFoundReply` | I could not find that complaint. | ನನಗೆ ಆ ದೂರು ಸಿಗಲಿಲ್ಲ. | [ ] |
| `hf.notUnderstood` | I can report a pothole, garbage or a streetlight problem, or check a status. What is the problem? | ಗುಂಡಿ, ಕಸ ಅಥವಾ ಬೀದಿ ದೀಪದ ಸಮಸ್ಯೆ ದಾಖಲಿಸಲು ಅಥವಾ ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಲು ನಾನು ಸಹಾಯ ಮಾಡಬಲ್ಲೆ. ಸಮಸ್ಯೆ ಏನು? | [ ] |
| `hf.gotCategoryWhere` | Got it, a {category}. Where is it? | ತಿಳಿಯಿತು, {category}. ಅದು ಎಲ್ಲಿದೆ? | [ ] |
| `hf.cancelled` | Cancelled. Tell me another problem whenever you like. | ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ. ನಿಮಗೆ ಬೇಕಾದಾಗ ಮತ್ತೊಂದು ಸಮಸ್ಯೆ ಹೇಳಿ. | [ ] |
| `hf.askLocation` | Where is the problem? Say the street or area. | ಸಮಸ್ಯೆ ಎಲ್ಲಿದೆ? ಬೀದಿ ಅಥವಾ ಪ್ರದೇಶದ ಹೆಸರನ್ನು ಹೇಳಿ. | [ ] |
| `hf.badLocation` | Sorry, I didn't get the place. Say the street or area, for example Anna Nagar 5th Street. | ಕ್ಷಮಿಸಿ, ಸ್ಥಳ ಅರ್ಥವಾಗಲಿಲ್ಲ. ಬೀದಿ ಅಥವಾ ಪ್ರದೇಶವನ್ನು ಹೇಳಿ, ಉದಾ. ಅಣ್ಣಾ ನಗರ 5ನೇ ಬೀದಿ. | [ ] |
| `hf.fixedThanks` | Thank you. I have marked it fixed and closed. | ಧನ್ಯವಾದಗಳು. ಅದು ಸರಿಹೋಗಿದೆ ಎಂದು ಗುರುತಿಸಿ ಮುಚ್ಚಿದ್ದೇನೆ. | [ ] |
| `hf.reopened` | Sorry about that. I have reopened it and reset the deadline so it is not forgotten. | ಅದಕ್ಕಾಗಿ ಕ್ಷಮಿಸಿ. ಅದನ್ನು ಮತ್ತೆ ತೆರೆದಿದ್ದೇನೆ ಮತ್ತು ಮರೆಯದಿರಲು ಕೊನೆಯ ದಿನಾಂಕವನ್ನು ಮರುಹೊಂದಿಸಿದ್ದೇನೆ. | [ ] |
| `hf.verifySaveFail` | I could not save that. Please try again from the screen. | ಅದನ್ನು ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಪರದೆಯಿಂದ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. | [ ] |
| `hf.tellAnother` | Tell me another problem, or say stop. | ಮತ್ತೊಂದು ಸಮಸ್ಯೆಯನ್ನು ಹೇಳಿ, ಅಥವಾ ನಿಲ್ಲಿಸು ಎಂದು ಹೇಳಿ. | [ ] |
| `hf.verifyYesNo` | Please say yes if it was fixed, or no if it was not. | ಸರಿಹೋಗಿದ್ದರೆ ಹೌದು ಎಂದು ಹೇಳಿ, ಅಥವಾ ಸರಿಹೋಗದಿದ್ದರೆ ಇಲ್ಲ ಎಂದು ಹೇಳಿ. | [ ] |
| `hf.needLocation` | I still need the location. Where is it? | ನನಗೆ ಇನ್ನೂ ಸ್ಥಳ ಬೇಕು. ಅದು ಎಲ್ಲಿದೆ? | [ ] |
| `hf.registered` | Registered. Your complaint ID is {id}. I will track it for you. Tell me another problem, ask for your list, or say stop. | ನೋಂದಾಯಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ದೂರು ಸಂಖ್ಯೆ {id}. ನಾನು ಅದನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡುತ್ತೇನೆ. ಮತ್ತೊಂದು ಸಮಸ್ಯೆ ಹೇಳಿ, ನಿಮ್ಮ ಪಟ್ಟಿ ಕೇಳಿ, ಅಥವಾ ನಿಲ್ಲಿಸು ಎಂದು ಹೇಳಿ. | [ ] |
| `hf.registerFail` | Sorry, I couldn't register it. Please tap the confirm button, or say confirm again. | ಕ್ಷಮಿಸಿ, ನೋಂದಾಯಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಖಚಿತ ಬಟನ್ ಟ್ಯಾಪ್ ಮಾಡಿ, ಅಥವಾ ಮತ್ತೆ ಖಚಿತ ಎಂದು ಹೇಳಿ. | [ ] |
| `hf.nothingToSupport` | There is nothing nearby to support. Say confirm to file it. | ಬೆಂಬಲಿಸಲು ಹತ್ತಿರದಲ್ಲಿ ಯಾವುದೂ ಇಲ್ಲ. ದಾಖಲಿಸಲು ಖಚಿತ ಎಂದು ಹೇಳಿ. | [ ] |
| `hf.supported` | Done. I added your voice to {id}. It now gets higher priority. Tell me another problem, or say stop. | ಆಯಿತು. {id} ಗೆ ನಿಮ್ಮ ಧ್ವನಿಯನ್ನು ಸೇರಿಸಿದ್ದೇನೆ. ಈಗ ಅದಕ್ಕೆ ಹೆಚ್ಚಿನ ಆದ್ಯತೆ ಸಿಗುತ್ತದೆ. ಮತ್ತೊಂದು ಸಮಸ್ಯೆ ಹೇಳಿ, ಅಥವಾ ನಿಲ್ಲಿಸು ಎಂದು ಹೇಳಿ. | [ ] |
| `hf.supportFail` | I couldn't add your voice. Please try again. | ನಿಮ್ಮ ಧ್ವನಿಯನ್ನು ಸೇರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. | [ ] |
| `hf.locChanged` | Location changed. | ಸ್ಥಳ ಬದಲಾಯಿಸಲಾಗಿದೆ. | [ ] |
| `hf.catChanged` | Category changed. | ವರ್ಗ ಬದಲಾಯಿಸಲಾಗಿದೆ. | [ ] |
| `hf.sevChanged` | Severity changed. | ತೀವ್ರತೆ ಬದಲಾಯಿಸಲಾಗಿದೆ. | [ ] |
| `hf.confirmHint` | Say confirm to file it, cancel to discard, or tell me what to change, like change location to Adyar. | ದಾಖಲಿಸಲು ಖಚಿತ, ಕೈಬಿಡಲು ರದ್ದು, ಅಥವಾ ಏನು ಬದಲಾಯಿಸಬೇಕು ಎಂದು ಹೇಳಿ, ಉದಾ. ಸ್ಥಳವನ್ನು ಅಡ್ಯಾರ್‌ಗೆ ಬದಲಾಯಿಸಿ. | [ ] |
| `hf.clarifyCategory` | Is it a pothole, garbage or a streetlight problem? | ಅದು ಗುಂಡಿ, ಕಸ ಅಥವಾ ಬೀದಿ ದೀಪದ ಸಮಸ್ಯೆಯೇ? | [ ] |
| `hf.clarifyFail` | Sorry, I still didn't get the category. Please use the buttons on the screen. | ಕ್ಷಮಿಸಿ, ನನಗೆ ಇನ್ನೂ ವರ್ಗ ತಿಳಿಯಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಪರದೆಯ ಮೇಲಿನ ಬಟನ್‌ಗಳನ್ನು ಬಳಸಿ. | [ ] |
| `hf.followUpAsk` | Shall I file the {category} too, at the same location? | ಅದೇ ಸ್ಥಳದಲ್ಲಿ {category} ಅನ್ನೂ ದಾಖಲಿಸಲೇ? | [ ] |
| `hf.problemAt` | {category} at {where}, {severity} severity. | {where} ನಲ್ಲಿ {category}, {severity} ತೀವ್ರತೆ. | [ ] |
| `hf.alsoMentioned` | You also mentioned {also}. Report that next. | ನೀವು {also} ಅನ್ನೂ ಉಲ್ಲೇಖಿಸಿದ್ದೀರಿ. ಅದನ್ನು ಮುಂದೆ ದಾಖಲಿಸಿ. | [ ] |
| `hf.gpsUseMyLocation` | Use my location | ನನ್ನ ಸ್ಥಳವನ್ನು ಬಳಸಿ | [ ] |
| `hf.gpsLocating` | Finding you… | ನಿಮ್ಮನ್ನು ಹುಡುಕುತ್ತಿದೆ… | [ ] |
| `hf.gpsFound` | Using {area} | {area} ಬಳಸಲಾಗುತ್ತಿದೆ | [ ] |
| `hf.gpsOutOfRange` | You seem to be outside the areas we know — the location box is unchanged. | ನಾವು ತಿಳಿದಿರುವ ಪ್ರದೇಶಗಳಿಂದ ನೀವು ಹೊರಗಿರುವಂತೆ ತೋರುತ್ತಿದೆ — ಸ್ಥಳ ಪೆಟ್ಟಿಗೆ ಬದಲಾಗಿಲ್ಲ. | [ ] |
| `hf.gpsDenied` | Location permission was denied. Type the street or area instead. | ಸ್ಥಳದ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ಬದಲಿಗೆ ಬೀದಿ ಅಥವಾ ಪ್ರದೇಶವನ್ನು ಟೈಪ್ ಮಾಡಿ. | [ ] |
| `hf.gpsTimeout` | We couldn't get your location in time. Type the street or area instead. | ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ನಿಮ್ಮ ಸ್ಥಳ ಸಿಗಲಿಲ್ಲ. ಬದಲಿಗೆ ಬೀದಿ ಅಥವಾ ಪ್ರದೇಶವನ್ನು ಟೈಪ್ ಮಾಡಿ. | [ ] |
| `hf.gpsUnavailable` | Location isn't available on this device. Type the street or area instead. | ಈ ಸಾಧನದಲ್ಲಿ ಸ್ಥಳ ಲಭ್ಯವಿಲ್ಲ. ಬದಲಿಗೆ ಬೀದಿ ಅಥವಾ ಪ್ರದೇಶವನ್ನು ಟೈಪ್ ಮಾಡಿ. | [ ] |
| `hf.gpsChecking` | One moment, I am finding where you are. | ಒಂದು ಕ್ಷಣ, ನೀವು ಎಲ್ಲಿದ್ದೀರಿ ಎಂದು ಹುಡುಕುತ್ತಿದ್ದೇನೆ. | [ ] |
| `hf.gpsHere` | right here | ಇಲ್ಲಿಯೇ ಹತ್ತಿರದಲ್ಲಿ | [ ] |
| `hf.gpsNearby` | about {m} metres away | ಸುಮಾರು {m} ಮೀಟರ್ ದೂರದಲ್ಲಿ | [ ] |
| `hf.gpsKm` | about {km} kilometres away | ಸುಮಾರು {km} ಕಿಲೋಮೀಟರ್ ದೂರದಲ್ಲಿ | [ ] |
| `hf.severityLOW` | low | ಕಡಿಮೆ | [ ] |
| `hf.severityMEDIUM` | medium | ಮಧ್ಯಮ | [ ] |
| `hf.severityHIGH` | high | ಹೆಚ್ಚು | [ ] |
| `hf.dupOne` | 1 person has already reported this nearby. Say add my voice to support it, or confirm to file a new one. | ಹತ್ತಿರದಲ್ಲಿ 1 ವ್ಯಕ್ತಿ ಈಗಾಗಲೇ ಇದನ್ನು ವರದಿ ಮಾಡಿದ್ದಾರೆ. ಬೆಂಬಲಿಸಲು ನನ್ನ ಧ್ವನಿ ಸೇರಿಸಿ ಎಂದು ಹೇಳಿ, ಅಥವಾ ಹೊಸದಾಗಿ ದಾಖಲಿಸಲು ಖಚಿತ ಎಂದು ಹೇಳಿ. | [ ] |
| `hf.dupMany` | {n} people have already reported this nearby. Say add my voice to support it, or confirm to file a new one. | ಹತ್ತಿರದಲ್ಲಿ {n} ಜನರು ಈಗಾಗಲೇ ಇದನ್ನು ವರದಿ ಮಾಡಿದ್ದಾರೆ. ಬೆಂಬಲಿಸಲು ನನ್ನ ಧ್ವನಿ ಸೇರಿಸಿ ಎಂದು ಹೇಳಿ, ಅಥವಾ ಹೊಸದಾಗಿ ದಾಖಲಿಸಲು ಖಚಿತ ಎಂದು ಹೇಳಿ. | [ ] |
| `hf.sayConfirmOrChange` | Say confirm, or tell me what to change. | ಖಚಿತ ಎಂದು ಹೇಳಿ, ಅಥವಾ ಏನು ಬದಲಾಯಿಸಬೇಕು ಎಂದು ಹೇಳಿ. | [ ] |
| `hf.listNone` | You have no complaints yet. | ನಿಮಗೆ ಇನ್ನೂ ಯಾವುದೇ ದೂರುಗಳಿಲ್ಲ. | [ ] |
| `hf.listIntro` | You have {n} {plural}. | ನಿಮ್ಮ ಬಳಿ {n} {plural} ಇವೆ. | [ ] |
| `hf.complaintOne` | complaint | ದೂರು | [ ] |
| `hf.complaintMany` | complaints | ದೂರುಗಳು | [ ] |
| `hf.itemResolved` | resolved | ಪರಿಹರಿಸಲಾಗಿದೆ | [ ] |
| `hf.itemLevel` | with level {n} of 4 | 4 ರಲ್ಲಿ ಹಂತ {n} ರಲ್ಲಿ | [ ] |
| `hf.spokenPOTHOLE` | pothole | ಗುಂಡಿ | [ ] |
| `hf.spokenGARBAGE` | garbage problem | ಕಸದ ಸಮಸ್ಯೆ | [ ] |
| `hf.spokenSTREETLIGHT` | streetlight problem | ಬೀದಿ ದೀಪದ ಸಮಸ್ಯೆ | [ ] |
| `hf.taUnavailable` | Hands-free needs a Tamil voice installed on this device for Tamil. It is on in English — switch the language to English to use it. | ತಮಿಳಿನಲ್ಲಿ ಹ್ಯಾಂಡ್ಸ್-ಫ್ರೀ ಬಳಸಲು ಈ ಸಾಧನದಲ್ಲಿ ತಮಿಳು ಧ್ವನಿ ಇನ್‌ಸ್ಟಾಲ್ ಆಗಿರಬೇಕು. ಇದು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಆನ್ ಆಗಿದೆ — ಬಳಸಲು ಭಾಷೆಯನ್ನು ಇಂಗ್ಲಿಷ್‌ಗೆ ಬದಲಾಯಿಸಿ. | [ ] |

## Telugu (`src/i18n/te.json`)

| Key | English | Draft (te) | Reviewed |
| --- | --- | --- | --- |
| `appName` | CivicLadder | CivicLadder | [ ] |
| `tagline` | Speak. Track. Escalate. | మాట్లాడండి. ట్రాక్ చేయండి. ముందుకు తీసుకెళ్లండి. | [ ] |
| `langEn` | English | English | [ ] |
| `langHi` | हिन्दी | हिन्दी | [ ] |
| `langTa` | தமிழ் | தமிழ் | [ ] |
| `langKn` | ಕನ್ನಡ | ಕನ್ನಡ | [ ] |
| `langTe` | తెలుగు | తెలుగు | [ ] |
| `langTaComingSoon` | Tamil coming soon | తమిళం త్వరలో వస్తుంది | [ ] |
| `demoControls` | Demo controls | డెమో నియంత్రణలు | [ ] |
| `demoControlsHide` | Hide demo controls | డెమో నియంత్రణలను దాచు | [ ] |
| `simulatedTime` | Simulated time | సిమ్యులేట్ చేసిన సమయం | [ ] |
| `advance1` | +1 day | +1 రోజు | [ ] |
| `advance3` | +3 days | +3 రోజులు | [ ] |
| `advance7` | +7 days | +7 రోజులు | [ ] |
| `simulateResolve` | Simulate officer resolves | అధికారి పరిష్కరించినట్లు చూపు | [ ] |
| `resetDemo` | Reset demo | డెమో రీసెట్ | [ ] |
| `steps.speak` | Speak | మాట | [ ] |
| `steps.confirm` | Confirm | నిర్ధారణ | [ ] |
| `steps.track` | Track | ట్రాక్ | [ ] |
| `tapAndSpeak` | Tap and speak | ట్యాప్ చేసి మాట్లాడండి | [ ] |
| `listening` | Listening… | వింటోంది… | [ ] |
| `tapToStop` | Tap to stop | ఆపడానికి ట్యాప్ చేయండి | [ ] |
| `transcriptPlaceholder` | Your words will appear here… | మీ మాటలు ఇక్కడ కనిపిస్తాయి… | [ ] |
| `tryThese` | Or try one of these: | లేదా వీటిలో ఒకదాన్ని ప్రయత్నించండి: | [ ] |
| `example1` | Pothole on Anna Nagar 5th Street | అన్నా నగర్ 5వ వీధిలో గుంత | [ ] |
| `example2` | Garbage pile near Adyar bus stop | అడయార్ బస్ స్టాప్ వద్ద చెత్త కుప్ప | [ ] |
| `example3` | Streetlight not working in T Nagar | టి నగర్‌లో వీధి దీపం వెలగడం లేదు | [ ] |
| `typeInstead` | Type instead | టైప్ చేయండి | [ ] |
| `typePlaceholder` | Type your complaint, e.g. Large pothole on Anna Nagar 5th Street | మీ ఫిర్యాదును టైప్ చేయండి, ఉదా. అన్నా నగర్ 5వ వీధిలో పెద్ద గుంత | [ ] |
| `submitTyped` | Submit | సమర్పించు | [ ] |
| `voiceUnsupported` | Voice needs Chrome or Edge and microphone access. You can still type below. | వాయిస్ కోసం Chrome లేదా Edge మరియు మైక్రోఫోన్ అనుమతి అవసరం. మీరు క్రింద టైప్ చేయవచ్చు. | [ ] |
| `micDenied` | Microphone access was denied. Allow it in your browser, or type instead. | మైక్రోఫోన్ అనుమతి నిరాకరించబడింది. బ్రౌజర్‌లో అనుమతించండి లేదా టైప్ చేయండి. | [ ] |
| `noSpeech` | I didn't hear anything. Tap the mic and speak a little louder. | ఏమీ వినిపించలేదు. మైక్ ట్యాప్ చేసి కొంచెం గట్టిగా మాట్లాడండి. | [ ] |
| `networkError` | Something went wrong connecting to the server. Please try again. | సర్వర్‌తో కనెక్ట్ కావడంలో సమస్య వచ్చింది. దయచేసి మళ్లీ ప్రయత్నించండి. | [ ] |
| `confirmTitle` | Confirm your complaint | మీ ఫిర్యాదును నిర్ధారించండి | [ ] |
| `confirmCategory` | Category | వర్గం | [ ] |
| `confirmLocation` | Location | స్థలం | [ ] |
| `confirmCity` | City | నగరం | [ ] |
| `confirmSeverity` | Severity | తీవ్రత | [ ] |
| `severityLow` | Low | తక్కువ | [ ] |
| `severityMedium` | Medium | మధ్యస్థం | [ ] |
| `severityHigh` | High | ఎక్కువ | [ ] |
| `yourWords` | Your words | మీ మాటలు | [ ] |
| `confirmRegister` | Confirm and register | నిర్ధారించి నమోదు చేయండి | [ ] |
| `speakAgain` | Speak again | మళ్లీ మాట్లాడండి | [ ] |
| `chooseCategory` | Choose a category | వర్గాన్ని ఎంచుకోండి | [ ] |
| `categoryMissing` | I couldn't tell the category. Please choose one below. | వర్గాన్ని గుర్తించలేకపోయాను. దయచేసి క్రింద ఎంచుకోండి. | [ ] |
| `locationPlaceholder` | e.g. Anna Nagar 5th Street | ఉదా. అన్నా నగర్ 5వ వీధి | [ ] |
| `registered` | Complaint registered | ఫిర్యాదు నమోదైంది | [ ] |
| `complaintId` | Complaint ID | ఫిర్యాదు ఐడి | [ ] |
| `expectedBy` | Expected resolution by | అంచనా పరిష్కారం | [ ] |
| `copyId` | Copy ID | ఐడి కాపీ చేయి | [ ] |
| `copied` | Copied | కాపీ అయింది | [ ] |
| `officerLadder` | Officer Ladder | అధికారి శ్రేణి | [ ] |
| `statusOpen` | Open | తెరిచి ఉంది | [ ] |
| `statusEscalated` | Escalated | ముందుకు పంపబడింది | [ ] |
| `statusResolved` | Resolved | పరిష్కరించబడింది | [ ] |
| `overdue` | Overdue | గడువు ముగిసింది | [ ] |
| `level` | Level | స్థాయి | [ ] |
| `deadline` | Deadline | గడువు | [ ] |
| `resolvedAt` | Resolved | పరిష్కరించబడింది | [ ] |
| `timeLeft` | Time left | మిగిలిన సమయం | [ ] |
| `level1` | Junction Engineer | జంక్షన్ ఇంజనీర్ | [ ] |
| `level2` | Assistant Engineer | సహాయ ఇంజనీర్ | [ ] |
| `level3` | Executive Engineer | కార్యనిర్వాహక ఇంజనీర్ | [ ] |
| `level4` | Zonal Officer | జోనల్ అధికారి | [ ] |
| `categoryPOTHOLE` | Pothole | గుంత | [ ] |
| `categoryGARBAGE` | Garbage | చెత్త | [ ] |
| `categorySTREETLIGHT` | Streetlight | వీధి దీపం | [ ] |
| `escalatedFrom` | Escalated from level {from} to level {to} | స్థాయి {from} నుండి స్థాయి {to} కు పంపబడింది | [ ] |
| `deadlineMissed` | Deadline missed at level {n} | స్థాయి {n} వద్ద గడువు దాటింది | [ ] |
| `myComplaints` | My complaints | నా ఫిర్యాదులు | [ ] |
| `emptyComplaints` | No complaints yet. Tap the mic to report one. | ఇంకా ఫిర్యాదులు లేవు. నమోదు చేయడానికి మైక్ ట్యాప్ చేయండి. | [ ] |
| `openStatus` | Open status | స్థితిని తెరువు | [ ] |
| `back` | Back | వెనుకకు | [ ] |
| `unknownReply` | I can help you report a pothole, garbage or streetlight problem, or check a complaint status. Please try again. | గుంత, చెత్త లేదా వీధి దీపం సమస్యను నమోదు చేయడానికి లేదా ఫిర్యాదు స్థితిని చూడటానికి నేను సహాయం చేయగలను. దయచేసి మళ్లీ ప్రయత్నించండి. | [ ] |
| `askForId` | Which complaint? Say or type its ID, for example C L 1001. | ఏ ఫిర్యాదు? దాని ఐడి చెప్పండి లేదా టైప్ చేయండి, ఉదా. C L 1001. | [ ] |
| `notFound` | I could not find that complaint ID. Please check and try again. | ఆ ఫిర్యాదు ఐడి కనుగొనబడలేదు. దయచేసి సరిచూసి మళ్లీ ప్రయత్నించండి. | [ ] |
| `resolving` | Resolving… | పరిష్కరిస్తోంది… | [ ] |
| `registering` | Registering… | నమోదు చేస్తోంది… | [ ] |
| `loading` | Loading… | లోడ్ అవుతోంది… | [ ] |
| `nowWith` | Currently with | ప్రస్తుతం వీరి వద్ద | [ ] |
| `backendUnavailable` | Can't reach the CivicLadder server right now. Complaints can't be registered until it is back. | ప్రస్తుతం CivicLadder సర్వర్‌ను చేరుకోలేకపోతున్నాము. అది తిరిగి వచ్చేవరకు ఫిర్యాదులను నమోదు చేయలేము. | [ ] |
| `serverSlow` | The server is taking too long. Please try again in a moment. | సర్వర్ స్పందించడానికి ఎక్కువ సమయం తీసుకుంటోంది. దయచేసి కాసేపటి తర్వాత మళ్లీ ప్రయత్నించండి. | [ ] |
| `retry` | Retry | మళ్లీ ప్రయత్నించు | [ ] |
| `locationMissing` | Please enter the location before registering. | దయచేసి నమోదు చేసే ముందు స్థలాన్ని నమోదు చేయండి. | [ ] |
| `registeredSpoken` | Your complaint is registered. Your complaint ID is {id}. Expected resolution by {date}. | మీ ఫిర్యాదు నమోదైంది. మీ ఫిర్యాదు ఐడి {id}. అంచనా పరిష్కారం {date}. | [ ] |
| `noTamilVoice` | No Tamil voice is installed on this device, so replies are shown as text only. You can still speak or type in Tamil. | ఈ పరికరంలో తమిళ వాయిస్ ఇన్‌స్టాల్ కాలేదు, కాబట్టి సమాధానాలు టెక్స్ట్‌గా మాత్రమే చూపబడతాయి. మీరు ఇంకా తమిళంలో మాట్లాడవచ్చు లేదా టైప్ చేయవచ్చు. | [ ] |
| `queuedSaved` | Saved on your phone, I'll send it when you're back online | మీ ఫోన్‌లో సేవ్ చేయబడింది, మీరు ఆన్‌లైన్‌లోకి వచ్చినప్పుడు పంపుతాను | [ ] |
| `queuedSent` | Sent. Your complaint ID is {id}. | పంపబడింది. మీ ఫిర్యాదు ఐడి {id}. | [ ] |
| `queuedProblem` | One saved item could not be sent and was removed. | సేవ్ చేసిన ఒక అంశాన్ని పంపలేకపోయాము మరియు అది తీసివేయబడింది. | [ ] |
| `queueFull` | Your saved list is full (20). Please reconnect to send them. | మీ సేవ్ చేసిన జాబితా నిండింది (20). పంపడానికి దయచేసి ఇంటర్నెట్‌కు కనెక్ట్ చేయండి. | [ ] |
| `waitingToSend` | Waiting to send | పంపడానికి వేచి ఉంది | [ ] |
| `waitingShort` | waiting | వేచి ఉంది | [ ] |
| `sendNow` | Send now | ఇప్పుడే పంపు | [ ] |
| `alreadyFiledMsg` | You already filed this complaint — it is {id}. Opening it now. | మీరు ఈ ఫిర్యాదును ఇప్పటికే నమోదు చేశారు — అది {id}. ఇప్పుడే తెరుస్తున్నాను. | [ ] |
| `alreadyRegistered` | This complaint was already registered as {id}. | ఈ ఫిర్యాదు ఇప్పటికే {id} గా నమోదు చేయబడింది. | [ ] |
| `filingLimit` | You've filed several complaints in the last hour. Please take a short break and try again later. | గత గంటలో మీరు అనేక ఫిర్యాదులు నమోదు చేశారు. దయచేసి కొంచెం విరామం తీసుకొని తర్వాత ప్రయత్నించండి. | [ ] |
| `youAreOffline` | You're offline. Complaints you file now will be saved on your phone. | మీరు ఆఫ్‌లైన్‌లో ఉన్నారు. ఇప్పుడు నమోదు చేసే ఫిర్యాదులు మీ ఫోన్‌లో సేవ్ చేయబడతాయి. | [ ] |
| `serverWaking` | Server is waking up, retrying in {s}s | సర్వర్ ప్రారంభమవుతోంది, {s} సెకన్లలో మళ్లీ ప్రయత్నిస్తోంది | [ ] |
| `newVersion` | New version available — tap to refresh | కొత్త వెర్షన్ అందుబాటులో ఉంది — రిఫ్రెష్ చేయడానికి ట్యాప్ చేయండి | [ ] |
| `errorTitle` | Something went wrong | ఏదో తప్పు జరిగింది | [ ] |
| `errorBody` | Sorry, the app hit an unexpected problem. Anything you saved offline is still safe on your phone. | క్షమించండి, యాప్‌లో ఊహించని సమస్య ఎదురైంది. మీరు ఆఫ్‌లైన్‌లో సేవ్ చేసినవన్నీ మీ ఫోన్‌లో సురక్షితంగా ఉన్నాయి. | [ ] |
| `errorReload` | Reload | మళ్లీ లోడ్ చేయి | [ ] |
| `followUpAsk` | Shall I file the {category} problem too, at the same location? | అదే స్థలంలో {category} సమస్యను కూడా నమోదు చేయమంటారా? | [ ] |
| `followUpYes` | Yes, file it too | అవును, దానిని కూడా నమోదు చేయి | [ ] |
| `followUpNo` | No, thanks | వద్దు, ధన్యవాదాలు | [ ] |
| `gpsUseMyLocation` | Use my location | నా స్థలాన్ని ఉపయోగించు | [ ] |
| `gpsLocating` | Finding you… | మిమ్మల్ని కనుగొంటోంది… | [ ] |
| `gpsFound` | Using {area} | {area} ఉపయోగించబడుతోంది | [ ] |
| `gpsOutOfRange` | You seem to be outside the areas we know — the location box is unchanged. | మీరు మాకు తెలిసిన ప్రాంతాల వెలుపల ఉన్నట్లు కనిపిస్తోంది — స్థలం బాక్స్ మారలేదు. | [ ] |
| `gpsDenied` | Location permission was denied. Type the street or area instead. | స్థలం అనుమతి నిరాకరించబడింది. బదులుగా వీధి లేదా ప్రాంతాన్ని టైప్ చేయండి. | [ ] |
| `gpsTimeout` | We couldn't get your location in time. Type the street or area instead. | సమయానికి మీ స్థలాన్ని పొందలేకపోయాము. బదులుగా వీధి లేదా ప్రాంతాన్ని టైప్ చేయండి. | [ ] |
| `gpsUnavailable` | Location isn't available on this device. Type the street or area instead. | ఈ పరికరంలో స్థలం అందుబాటులో లేదు. బదులుగా వీధి లేదా ప్రాంతాన్ని టైప్ చేయండి. | [ ] |
| `hf.welcome` | Hands-free is on. Tell me the problem and where it is. Say stop at any time to leave. | హ్యాండ్స్-ఫ్రీ ఆన్‌లో ఉంది. సమస్య మరియు అది ఎక్కడ ఉందో చెప్పండి. బయటకు రావడానికి ఎప్పుడైనా ఆపు అని చెప్పండి. | [ ] |
| `hf.verifyAsk` | Your complaint {id} was marked resolved. Was it fixed? Say yes or no. | మీ ఫిర్యాదు {id} పరిష్కరించబడినట్లు గుర్తించబడింది. అది సరిపోయిందా? అవును లేదా కాదు అని చెప్పండి. | [ ] |
| `hf.micNeeded` | I need microphone access. Switching back to tap mode. | నాకు మైక్రోఫోన్ అనుమతి అవసరం. ట్యాప్ మోడ్‌కు తిరిగి వెళ్తున్నాను. | [ ] |
| `hf.networkLost` | Speech recognition needs the internet and I lost it. Switching to tap mode. | వాయిస్ గుర్తింపుకు ఇంటర్నెట్ అవసరం మరియు కనెక్షన్ పోయింది. ట్యాప్ మోడ్‌కు తిరిగి వెళ్తున్నాను. | [ ] |
| `hf.silence` | I can't hear anything, so I'm switching back to tap mode. | నాకు ఏమీ వినిపించడం లేదు, కాబట్టి ట్యాప్ మోడ్‌కు తిరిగి వెళ్తున్నాను. | [ ] |
| `hf.promptConfirm` | Say confirm, cancel, or what to change. | నిర్ధారించు, రద్దు, లేదా ఏమి మార్చాలో చెప్పండి. | [ ] |
| `hf.promptVerify` | Was it fixed? Say yes or no. | అది సరిపోయిందా? అవును లేదా కాదు అని చెప్పండి. | [ ] |
| `hf.promptLocation` | Where is it? | అది ఎక్కడ ఉంది? | [ ] |
| `hf.nothingHeard` | I didn't hear anything. Tell me the problem and where it is. | ఏమీ వినిపించలేదు. సమస్య మరియు అది ఎక్కడ ఉందో చెప్పండి. | [ ] |
| `hf.exit` | Okay, leaving hands-free. | సరే, హ్యాండ్స్-ఫ్రీ మోడ్ నుండి బయటకు వస్తున్నాను. | [ ] |
| `hf.serverFail` | I can't reach the server. Switching to tap mode. | సర్వర్‌ను చేరుకోలేకపోతున్నాను. ట్యాప్ మోడ్‌కు తిరిగి వెళ్తున్నాను. | [ ] |
| `hf.serverRetry` | Sorry, I couldn't reach the server. Please say that again. | క్షమించండి, సర్వర్‌ను చేరుకోలేకపోయాను. దయచేసి మళ్లీ చెప్పండి. | [ ] |
| `hf.whichId` | Which complaint? Say the ID, for example C L 1 0 0 1. | ఏ ఫిర్యాదు? ఐడి చెప్పండి, ఉదా. సి ఎల్ 1 0 0 1. | [ ] |
| `hf.notFoundReply` | I could not find that complaint. | నాకు ఆ ఫిర్యాదు కనుగొనబడలేదు. | [ ] |
| `hf.notUnderstood` | I can report a pothole, garbage or a streetlight problem, or check a status. What is the problem? | గుంత, చెత్త లేదా వీధి దీపం సమస్యను నమోదు చేయడానికి లేదా స్థితిని చూడటానికి నేను సహాయం చేయగలను. సమస్య ఏమిటి? | [ ] |
| `hf.gotCategoryWhere` | Got it, a {category}. Where is it? | అర్థమైంది, {category}. అది ఎక్కడ ఉంది? | [ ] |
| `hf.cancelled` | Cancelled. Tell me another problem whenever you like. | రద్దు చేయబడింది. మీకు నచ్చినప్పుడు మరో సమస్య చెప్పండి. | [ ] |
| `hf.askLocation` | Where is the problem? Say the street or area. | సమస్య ఎక్కడ ఉంది? వీధి లేదా ప్రాంతం పేరు చెప్పండి. | [ ] |
| `hf.badLocation` | Sorry, I didn't get the place. Say the street or area, for example Anna Nagar 5th Street. | క్షమించండి, స్థలం అర్థం కాలేదు. వీధి లేదా ప్రాంతాన్ని చెప్పండి, ఉదా. అన్నా నగర్ 5వ వీధి. | [ ] |
| `hf.fixedThanks` | Thank you. I have marked it fixed and closed. | ధన్యవాదాలు. అది సరిపోయిందని గుర్తించి మూసివేశాను. | [ ] |
| `hf.reopened` | Sorry about that. I have reopened it and reset the deadline so it is not forgotten. | దానికి క్షమించండి. దానిని మళ్లీ తెరిచాను మరియు మర్చిపోకుండా గడువును రీసెట్ చేశాను. | [ ] |
| `hf.verifySaveFail` | I could not save that. Please try again from the screen. | నేను దానిని సేవ్ చేయలేకపోయాను. దయచేసి స్క్రీన్ నుండి మళ్లీ ప్రయత్నించండి. | [ ] |
| `hf.tellAnother` | Tell me another problem, or say stop. | మరో సమస్య చెప్పండి, లేదా ఆపు అని చెప్పండి. | [ ] |
| `hf.verifyYesNo` | Please say yes if it was fixed, or no if it was not. | సరిపోయి ఉంటే అవును అని చెప్పండి, లేకపోతే కాదు అని చెప్పండి. | [ ] |
| `hf.needLocation` | I still need the location. Where is it? | నాకు ఇంకా స్థలం కావాలి. అది ఎక్కడ ఉంది? | [ ] |
| `hf.registered` | Registered. Your complaint ID is {id}. I will track it for you. Tell me another problem, ask for your list, or say stop. | నమోదైంది. మీ ఫిర్యాదు ఐడి {id}. నేను దానిని ట్రాక్ చేస్తాను. మరో సమస్య చెప్పండి, మీ జాబితా అడగండి, లేదా ఆపు అని చెప్పండి. | [ ] |
| `hf.registerFail` | Sorry, I couldn't register it. Please tap the confirm button, or say confirm again. | క్షమించండి, నమోదు చేయలేకపోయాను. దయచేసి నిర్ధారించు బటన్‌ను నొక్కండి, లేదా మళ్లీ నిర్ధారించు అని చెప్పండి. | [ ] |
| `hf.nothingToSupport` | There is nothing nearby to support. Say confirm to file it. | మద్దతు ఇవ్వడానికి దగ్గరలో ఏమీ లేదు. నమోదు చేయడానికి నిర్ధారించు అని చెప్పండి. | [ ] |
| `hf.supported` | Done. I added your voice to {id}. It now gets higher priority. Tell me another problem, or say stop. | పూర్తయింది. {id} కు మీ గొంతును జోడించాను. ఇప్పుడు దానికి ఎక్కువ ప్రాధాన్యత లభిస్తుంది. మరో సమస్య చెప్పండి, లేదా ఆపు అని చెప్పండి. | [ ] |
| `hf.supportFail` | I couldn't add your voice. Please try again. | మీ గొంతును జోడించలేకపోయాను. దయచేసి మళ్లీ ప్రయత్నించండి. | [ ] |
| `hf.locChanged` | Location changed. | స్థలం మార్చబడింది. | [ ] |
| `hf.catChanged` | Category changed. | వర్గం మార్చబడింది. | [ ] |
| `hf.sevChanged` | Severity changed. | తీవ్రత మార్చబడింది. | [ ] |
| `hf.confirmHint` | Say confirm to file it, cancel to discard, or tell me what to change, like change location to Adyar. | నమోదు చేయడానికి నిర్ధారించు, వదిలివేయడానికి రద్దు, లేదా ఏమి మార్చాలో చెప్పండి, ఉదా. స్థలాన్ని అడయార్‌కు మార్చు. | [ ] |
| `hf.clarifyCategory` | Is it a pothole, garbage or a streetlight problem? | అది గుంత, చెత్త లేదా వీధి దీపం సమస్యనా? | [ ] |
| `hf.clarifyFail` | Sorry, I still didn't get the category. Please use the buttons on the screen. | క్షమించండి, నాకు ఇంకా వర్గం అర్థం కాలేదు. దయచేసి స్క్రీన్‌పై ఉన్న బటన్లను ఉపయోగించండి. | [ ] |
| `hf.followUpAsk` | Shall I file the {category} too, at the same location? | అదే స్థలంలో {category} ను కూడా నమోదు చేయమంటారా? | [ ] |
| `hf.problemAt` | {category} at {where}, {severity} severity. | {where} వద్ద {category}, {severity} తీవ్రత. | [ ] |
| `hf.alsoMentioned` | You also mentioned {also}. Report that next. | మీరు {also} గురించి కూడా చెప్పారు. దానిని తర్వాత నమోదు చేయండి. | [ ] |
| `hf.gpsUseMyLocation` | Use my location | నా స్థలాన్ని ఉపయోగించు | [ ] |
| `hf.gpsLocating` | Finding you… | మిమ్మల్ని కనుగొంటోంది… | [ ] |
| `hf.gpsFound` | Using {area} | {area} ఉపయోగించబడుతోంది | [ ] |
| `hf.gpsOutOfRange` | You seem to be outside the areas we know — the location box is unchanged. | మీరు మాకు తెలిసిన ప్రాంతాల వెలుపల ఉన్నట్లు కనిపిస్తోంది — స్థలం బాక్స్ మారలేదు. | [ ] |
| `hf.gpsDenied` | Location permission was denied. Type the street or area instead. | స్థలం అనుమతి నిరాకరించబడింది. బదులుగా వీధి లేదా ప్రాంతాన్ని టైప్ చేయండి. | [ ] |
| `hf.gpsTimeout` | We couldn't get your location in time. Type the street or area instead. | సమయానికి మీ స్థలాన్ని పొందలేకపోయాము. బదులుగా వీధి లేదా ప్రాంతాన్ని టైప్ చేయండి. | [ ] |
| `hf.gpsUnavailable` | Location isn't available on this device. Type the street or area instead. | ఈ పరికరంలో స్థలం అందుబాటులో లేదు. బదులుగా వీధి లేదా ప్రాంతాన్ని టైప్ చేయండి. | [ ] |
| `hf.gpsChecking` | One moment, I am finding where you are. | ఒక క్షణం, మీరు ఎక్కడ ఉన్నారో కనుగొంటున్నాను. | [ ] |
| `hf.gpsHere` | right here | ఇక్కడే దగ్గరలో | [ ] |
| `hf.gpsNearby` | about {m} metres away | సుమారు {m} మీటర్ల దూరంలో | [ ] |
| `hf.gpsKm` | about {km} kilometres away | సుమారు {km} కిలోమీటర్ల దూరంలో | [ ] |
| `hf.severityLOW` | low | తక్కువ | [ ] |
| `hf.severityMEDIUM` | medium | మధ్యస్థం | [ ] |
| `hf.severityHIGH` | high | ఎక్కువ | [ ] |
| `hf.dupOne` | 1 person has already reported this nearby. Say add my voice to support it, or confirm to file a new one. | దగ్గరలో 1 వ్యక్తి ఇప్పటికే దీనిని నివేదించారు. మద్దతు ఇవ్వడానికి నా గొంతు జోడించు అని చెప్పండి, లేదా కొత్తది నమోదు చేయడానికి నిర్ధారించు అని చెప్పండి. | [ ] |
| `hf.dupMany` | {n} people have already reported this nearby. Say add my voice to support it, or confirm to file a new one. | దగ్గరలో {n} మంది ఇప్పటికే దీనిని నివేదించారు. మద్దతు ఇవ్వడానికి నా గొంతు జోడించు అని చెప్పండి, లేదా కొత్తది నమోదు చేయడానికి నిర్ధారించు అని చెప్పండి. | [ ] |
| `hf.sayConfirmOrChange` | Say confirm, or tell me what to change. | నిర్ధారించు అని చెప్పండి, లేదా ఏమి మార్చాలో చెప్పండి. | [ ] |
| `hf.listNone` | You have no complaints yet. | మీకు ఇంకా ఫిర్యాదులు లేవు. | [ ] |
| `hf.listIntro` | You have {n} {plural}. | మీకు {n} {plural} ఉన్నాయి. | [ ] |
| `hf.complaintOne` | complaint | ఫిర్యాదు | [ ] |
| `hf.complaintMany` | complaints | ఫిర్యాదులు | [ ] |
| `hf.itemResolved` | resolved | పరిష్కరించబడింది | [ ] |
| `hf.itemLevel` | with level {n} of 4 | 4 లో స్థాయి {n} వద్ద | [ ] |
| `hf.spokenPOTHOLE` | pothole | గుంత | [ ] |
| `hf.spokenGARBAGE` | garbage problem | చెత్త సమస్య | [ ] |
| `hf.spokenSTREETLIGHT` | streetlight problem | వీధి దీపం సమస్య | [ ] |
| `hf.taUnavailable` | Hands-free needs a Tamil voice installed on this device for Tamil. It is on in English — switch the language to English to use it. | తమిళంలో హ్యాండ్స్-ఫ్రీ కోసం ఈ పరికరంలో తమిళ వాయిస్ ఇన్‌స్టాల్ అయి ఉండాలి. ఇది ఇంగ్లీష్‌లో ఆన్‌లో ఉంది — ఉపయోగించడానికి భాషను ఇంగ్లీష్‌కు మార్చండి. | [ ] |

## Tamil (`src/i18n/ta.json` — includes existing draft strings plus updated `hf.listIntro` / language labels)

| Key | English | Draft (ta) | Reviewed |
| --- | --- | --- | --- |
| `appName` | CivicLadder | CivicLadder | [ ] |
| `tagline` | Speak. Track. Escalate. | பேசுங்கள். கண்காணியுங்கள். மேல்முறையீடு செய்யுங்கள். | [ ] |
| `langEn` | English | English | [ ] |
| `langHi` | हिन्दी | हिन्दी | [ ] |
| `langTa` | தமிழ் | தமிழ் | [ ] |
| `langKn` | ಕನ್ನಡ | ಕನ್ನಡ | [ ] |
| `langTe` | తెలుగు | తెలుగు | [ ] |
| `langTaComingSoon` | Tamil coming soon | தமிழ் விரைவில் | [ ] |
| `demoControls` | Demo controls | டெமோ கட்டுப்பாடுகள் | [ ] |
| `demoControlsHide` | Hide demo controls | டெமோ கட்டுப்பாடுகளை மறை | [ ] |
| `simulatedTime` | Simulated time | உருவகப்படுத்தப்பட்ட நேரம் | [ ] |
| `advance1` | +1 day | +1 நாள் | [ ] |
| `advance3` | +3 days | +3 நாட்கள் | [ ] |
| `advance7` | +7 days | +7 நாட்கள் | [ ] |
| `simulateResolve` | Simulate officer resolves | அதிகாரி தீர்த்ததை ஒப்புக் காட்டு | [ ] |
| `resetDemo` | Reset demo | டெமோ மீட்டமை | [ ] |
| `steps.speak` | Speak | பேசு | [ ] |
| `steps.confirm` | Confirm | உறுதி | [ ] |
| `steps.track` | Track | கண்காணி | [ ] |
| `tapAndSpeak` | Tap and speak | தட்டி பேசுங்கள் | [ ] |
| `listening` | Listening… | கேட்கிறது… | [ ] |
| `tapToStop` | Tap to stop | நிறுத்த தட்டவும் | [ ] |
| `transcriptPlaceholder` | Your words will appear here… | உங்கள் வார்த்தைகள் இங்கே தோன்றும்… | [ ] |
| `tryThese` | Or try one of these: | அல்லது இவற்றை முயற்சிக்கவும்: | [ ] |
| `example1` | Pothole on Anna Nagar 5th Street | அண்ணா நகர் 5வது தெருவில் குழி | [ ] |
| `example2` | Garbage pile near Adyar bus stop | அடையாறு பேருந்து நிறுத்தத்தில் குப்பை | [ ] |
| `example3` | Streetlight not working in T Nagar | டி நகரில் தெரு விளக்கு இயங்கவில்லை | [ ] |
| `typeInstead` | Type instead | தட்டச்சு செய்யவும் | [ ] |
| `typePlaceholder` | Type your complaint, e.g. Large pothole on Anna Nagar 5th Street | புகாரை தட்டச்சு செய்யுங்கள் | [ ] |
| `submitTyped` | Submit | சமர்ப்பி | [ ] |
| `voiceUnsupported` | Voice needs Chrome or Edge and microphone access. You can still type below. | குரலுக்கு Chrome அல்லது Edge தேவை. கீழே தட்டச்சு செய்யலாம். | [ ] |
| `micDenied` | Microphone access was denied. Allow it in your browser, or type instead. | மைக்கை அணுகல் மறுக்கப்பட்டது. அனுமதிக்கவும் அல்லது தட்டச்சு செய்யவும். | [ ] |
| `noSpeech` | I didn't hear anything. Tap the mic and speak a little louder. | எதுவும் கேட்கவில்லை. மீண்டும் முயற்சிக்கவும். | [ ] |
| `networkError` | Something went wrong connecting to the server. Please try again. | சேவையகத்துடன் இணைக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும். | [ ] |
| `confirmTitle` | Confirm your complaint | புகாரை உறுதிசெய்யவும் | [ ] |
| `confirmCategory` | Category | வகை | [ ] |
| `confirmLocation` | Location | இடம் | [ ] |
| `confirmCity` | City | நகரம் | [ ] |
| `confirmSeverity` | Severity | தீவிரம் | [ ] |
| `severityLow` | Low | குறைவு | [ ] |
| `severityMedium` | Medium | நடுத்தரம் | [ ] |
| `severityHigh` | High | அதிகம் | [ ] |
| `yourWords` | Your words | உங்கள் வார்த்தைகள் | [ ] |
| `confirmRegister` | Confirm and register | உறுதிப்படுத்தி பதிவு செய் | [ ] |
| `speakAgain` | Speak again | மீண்டும் பேசு | [ ] |
| `chooseCategory` | Choose a category | வகையைத் தேர்ந்தெடுக்கவும் | [ ] |
| `categoryMissing` | I couldn't tell the category. Please choose one below. | வகையை அறிய முடியவில்லை. கீழே தேர்ந்தெடுக்கவும். | [ ] |
| `locationPlaceholder` | e.g. Anna Nagar 5th Street | எ.கா. அண்ணா நகர் 5வது தெரு | [ ] |
| `registered` | Complaint registered | புகார் பதிவு செய்யப்பட்டது | [ ] |
| `complaintId` | Complaint ID | புகார் எண் | [ ] |
| `expectedBy` | Expected resolution by | எதிர்பார்க்கும் தீர்வு | [ ] |
| `copyId` | Copy ID | எண்ணை நகலெடு | [ ] |
| `copied` | Copied | நகலெடுக்கப்பட்டது | [ ] |
| `officerLadder` | Officer Ladder | அதிகாரி ஏணி | [ ] |
| `statusOpen` | Open | திறந்த | [ ] |
| `statusEscalated` | Escalated | மேல்முறையீடு | [ ] |
| `statusResolved` | Resolved | தீர்க்கப்பட்டது | [ ] |
| `overdue` | Overdue | காலம் கடந்த | [ ] |
| `level` | Level | நிலை | [ ] |
| `deadline` | Deadline | காலக்கெடு | [ ] |
| `resolvedAt` | Resolved | தீர்க்கப்பட்டது | [ ] |
| `timeLeft` | Time left | எஞ்சிய நேரம் | [ ] |
| `level1` | Junction Engineer | சந்திப்பு பொறியாளர் | [ ] |
| `level2` | Assistant Engineer | உதவி பொறியாளர் | [ ] |
| `level3` | Executive Engineer | செயல் பொறியாளர் | [ ] |
| `level4` | Zonal Officer | மண்டல அதிகாரி | [ ] |
| `categoryPOTHOLE` | Pothole | குழி | [ ] |
| `categoryGARBAGE` | Garbage | குப்பை | [ ] |
| `categorySTREETLIGHT` | Streetlight | தெரு விளக்கு | [ ] |
| `escalatedFrom` | Escalated from level {from} to level {to} | நிலை {from} இலிருந்து {to}க்கு மேல்முறையீடு | [ ] |
| `deadlineMissed` | Deadline missed at level {n} | நிலை {n} இல் காலக்கெடு கடந்தது | [ ] |
| `myComplaints` | My complaints | எனது புகார்கள் | [ ] |
| `emptyComplaints` | No complaints yet. Tap the mic to report one. | இன்னும் புகார்கள் இல்லை. மைக்கை தட்டி புகார் அளிக்கவும். | [ ] |
| `openStatus` | Open status | நிலையைத் திற | [ ] |
| `back` | Back | பின்செல் | [ ] |
| `unknownReply` | I can help you report a pothole, garbage or streetlight problem, or check a complaint status. Please try again. | குழி, குப்பை அல்லது தெரு விளக்கு புகாரை பதிவு செய்ய அல்லது நிலையை பார்க்க உதவுகிறேன். மீண்டும் முயற்சிக்கவும். | [ ] |
| `askForId` | Which complaint? Say or type its ID, for example C L 1001. | எந்த புகார்? அதன் எண்ணை சொல்லுங்கள், எ.கா. C L 1001. | [ ] |
| `notFound` | I could not find that complaint ID. Please check and try again. | அந்த புகார் எண் கிடைக்கவில்லை. சரிபார்த்து மீண்டும் முயற்சிக்கவும். | [ ] |
| `resolving` | Resolving… | தீர்க்கிறது… | [ ] |
| `registering` | Registering… | பதிவு செய்கிறது… | [ ] |
| `loading` | Loading… | ஏற்றுகிறது… | [ ] |
| `nowWith` | Currently with | தற்போது இருப்பது | [ ] |
| `backendUnavailable` | Can't reach the CivicLadder server right now. Complaints can't be registered until it is back. | CivicLadder சேவையகத்தை இப்போது அணுக முடியவில்லை. அது திரும்பும் வரை புகார்களைப் பதிவு செய்ய முடியாது. | [ ] |
| `serverSlow` | The server is taking too long. Please try again in a moment. | சேவையகம் தாமதமாகிறது. சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும். | [ ] |
| `retry` | Retry | மீண்டும் முயற்சி | [ ] |
| `locationMissing` | Please enter the location before registering. | பதிவு செய்வதற்கு முன் இடத்தை உள்ளிடவும். | [ ] |
| `registeredSpoken` | Your complaint is registered. Your complaint ID is {id}. Expected resolution by {date}. | உங்கள் புகார் பதிவு செய்யப்பட்டது. உங்கள் புகார் எண் {id}. எதிர்பார்க்கும் தீர்வு {date}. | [ ] |
| `noTamilVoice` | No Tamil voice is installed on this device, so replies are shown as text only. You can still speak or type in Tamil. | இந்த சாதனத்தில் தமிழ் குரல் நிறுவப்படவில்லை, எனவே பதில்கள் எழுத்தாக மட்டும் காட்டப்படும். தமிழில் பேசலாம் அல்லது தட்டச்சு செய்யலாம். | [ ] |
| `queuedSaved` | Saved on your phone, I'll send it when you're back online | உங்கள் போனில் சேமிக்கப்பட்டது, நீங்கள் இணையத்திற்கு திரும்பியதும் அனுப்புவேன் | [ ] |
| `queuedSent` | Sent. Your complaint ID is {id}. | அனுப்பப்பட்டது. உங்கள் புகார் எண் {id}. | [ ] |
| `queuedProblem` | One saved item could not be sent and was removed. | சேமித்த ஒரு பதிவை அனுப்ப முடியவில்லை, அது நீக்கப்பட்டது. | [ ] |
| `queueFull` | Your saved list is full (20). Please reconnect to send them. | உங்கள் சேமிப்பு பட்டியல் நிரம்பியது (20). அனுப்ப மீண்டும் இணையவும். | [ ] |
| `waitingToSend` | Waiting to send | அனுப்ப காத்திருக்கிறது | [ ] |
| `waitingShort` | waiting | காத்திருப்பு | [ ] |
| `sendNow` | Send now | இப்போது அனுப்பு | [ ] |
| `alreadyFiledMsg` | You already filed this complaint — it is {id}. Opening it now. | இந்த புகாரை ஏற்கனவை பதிவு செய்துள்ளீர்கள் — அது {id}. இப்போது திறக்கிறேன். | [ ] |
| `alreadyRegistered` | This complaint was already registered as {id}. | இந்த புகார் ஏற்கனவே {id} ஆக பதிவு செய்யப்பட்டது. | [ ] |
| `filingLimit` | You've filed several complaints in the last hour. Please take a short break and try again later. | நீங்கள் ஒரு மணி நேரத்தில் பல புகார்கள் பதிவு செய்துள்ளீர்கள். சற்று இடைவெளிக்குப் பிறகு முயற்சிக்கவும். | [ ] |
| `youAreOffline` | You're offline. Complaints you file now will be saved on your phone. | நீங்கள் இணையம் இல்லாமல் இருக்கிறீர்கள். இப்போது பதிவு செய்யும் புகார்கள் உங்கள் போனில் சேமிக்கப்படும். | [ ] |
| `serverWaking` | Server is waking up, retrying in {s}s | சேவையகம் விழிக்கிறது, {s} வினாடிகளில் மீண்டும் முயற்சிக்கிறது | [ ] |
| `newVersion` | New version available — tap to refresh | புதிய பதிப்பு வந்துள்ளது — புதுக்க தட்டவும் | [ ] |
| `errorTitle` | Something went wrong | எதோ தவறு ஏற்பட்டது | [ ] |
| `errorBody` | Sorry, the app hit an unexpected problem. Anything you saved offline is still safe on your phone. | மன்னிக்கவும், செயலியில் எதிர்பாராத பிரச்சனை ஏற்பட்டது. இணையம் இல்லாமல் சேமித்தவை அனைத்தும் உங்கள் போனில் பாதுகாப்பாக உள்ளன. | [ ] |
| `errorReload` | Reload | மீண்டும் ஏற்று | [ ] |
| `followUpAsk` | Shall I file the {category} problem too, at the same location? | அதே இடத்தில் {category} பிரச்சனையையும் பதிவு செய்யவா? | [ ] |
| `followUpYes` | Yes, file it too | ஆம், அதையும் பதிவு செய் | [ ] |
| `followUpNo` | No, thanks | வேண்டாம் | [ ] |
| `gpsUseMyLocation` | Use my location | என் இடத்தைப் பயன்படுத்து | [ ] |
| `gpsLocating` | Finding you… | உங்களைத் தேடுகிறேன்… | [ ] |
| `gpsFound` | Using {area} | {area} பயன்படுத்தப்படுகிறது | [ ] |
| `gpsOutOfRange` | You seem to be outside the areas we know — the location box is unchanged. | நீங்கள் நாங்கள் அறிந்த பகுதிகளுக்கு வெளியே இருக்கலாம் — இடப்பெட்டி மாறவில்லை. | [ ] |
| `gpsDenied` | Location permission was denied. Type the street or area instead. | இட அனுமதி மறுக்கப்பட்டது. தெரு அல்லது பகுதியை தட்டச்சு செய்யவும். | [ ] |
| `gpsTimeout` | We couldn't get your location in time. Type the street or area instead. | உங்கள் இடத்தை நேரத்தில் கண்டறிய முடியவில்லை. தெரு அல்லது பகுதியை தட்டச்சு செய்யவும். | [ ] |
| `gpsUnavailable` | Location isn't available on this device. Type the street or area instead. | இந்த சாதனத்தில் இடம் கிடைக்கவில்லை. தெரு அல்லது பகுதியை தட்டச்சு செய்யவும். | [ ] |
| `hf.welcome` | Hands-free is on. Tell me the problem and where it is. Say stop at any time to leave. | கையில்லாமல் பேசும் முறை இயங்குகிறது. பிரச்சனை மற்றும் அது எங்கே உள்ளது என்று சொல்லுங்கள். வெளியேற எப்போதும் நிறுத்து என்று சொல்லலாம். | [ ] |
| `hf.verifyAsk` | Your complaint {id} was marked resolved. Was it fixed? Say yes or no. | உங்கள் புகார் {id} தீர்க்கப்பட்டதாக குறிக்கப்பட்டது. அது சரியாகிவிட்டதா? ஆம் அல்லது இல்லை என்று சொல்லுங்கள். | [ ] |
| `hf.micNeeded` | I need microphone access. Switching back to tap mode. | மைக்கை அணுகல் தேவை. தட்டும் முறைக்கு திரும்புகிறேன். | [ ] |
| `hf.networkLost` | Speech recognition needs the internet and I lost it. Switching to tap mode. | பேச்சறிதலுக்கு இணையம் தேவை, அது இழக்கப்பட்டது. தட்டும் முறைக்கு திரும்புகிறேன். | [ ] |
| `hf.silence` | I can't hear anything, so I'm switching back to tap mode. | எதுவும் கேட்கவில்லை, அதனால் தட்டும் முறைக்கு திரும்புகிறேன். | [ ] |
| `hf.promptConfirm` | Say confirm, cancel, or what to change. | உறுதி, ரத்து, அல்லது என்ன மாற்றவேண்டும் என்று சொல்லுங்கள். | [ ] |
| `hf.promptVerify` | Was it fixed? Say yes or no. | அது சரியாகிவிட்டதா? ஆம் அல்லது இல்லை என்று சொல்லுங்கள். | [ ] |
| `hf.promptLocation` | Where is it? | அது எங்கே உள்ளது? | [ ] |
| `hf.nothingHeard` | I didn't hear anything. Tell me the problem and where it is. | எதுவும் கேட்கவில்லை. பிரச்சனை மற்றும் அது எங்கே உள்ளது என்று சொல்லுங்கள். | [ ] |
| `hf.exit` | Okay, leaving hands-free. | சரி, கையில்லாமல் பேசும் முறையை விட்டு வெளியேறுகிறேன். | [ ] |
| `hf.serverFail` | I can't reach the server. Switching to tap mode. | சேவையகத்தை அடைய முடியவில்லை. தட்டும் முறைக்கு திரும்புகிறேன். | [ ] |
| `hf.serverRetry` | Sorry, I couldn't reach the server. Please say that again. | மன்னிக்கவும், சேவையகத்தை அடைய முடியவில்லை. தயவுசெய்து மீண்டும் சொல்லுங்கள். | [ ] |
| `hf.whichId` | Which complaint? Say the ID, for example C L 1 0 0 1. | எந்த புகார்? எண்ணை சொல்லுங்கள், எ.கா. சி எல் 1 0 0 1. | [ ] |
| `hf.notFoundReply` | I could not find that complaint. | அந்த புகாரை கண்டுபிடிக்க முடியவில்லை. | [ ] |
| `hf.notUnderstood` | I can report a pothole, garbage or a streetlight problem, or check a status. What is the problem? | குழி, குப்பை அல்லது தெரு விளக்கு புகாரை பதிவு செய்ய அல்லது நிலையை பார்க்க உதவுகிறேன். பிரச்சனை என்ன? | [ ] |
| `hf.gotCategoryWhere` | Got it, a {category}. Where is it? | சரி, அது {category}. எங்கே உள்ளது? | [ ] |
| `hf.cancelled` | Cancelled. Tell me another problem whenever you like. | ரத்து செய்யப்பட்டது. வேறு பிரச்சனை இருந்தால் எப்போது வேண்டுமானாலும் சொல்லுங்கள். | [ ] |
| `hf.askLocation` | Where is the problem? Say the street or area. | பிரச்சனை எங்கே உள்ளது? தெரு அல்லது பகுதியை சொல்லுங்கள். | [ ] |
| `hf.badLocation` | Sorry, I didn't get the place. Say the street or area, for example Anna Nagar 5th Street. | மன்னிக்கவும், இடத்தை புரிந்துகொள்ள முடியவில்லை. தெரு அல்லது பகுதியை சொல்லுங்கள். | [ ] |
| `hf.fixedThanks` | Thank you. I have marked it fixed and closed. | நன்றி. அது சரியாகிவிட்டதாக குறித்து மூடிவிட்டேன். | [ ] |
| `hf.reopened` | Sorry about that. I have reopened it and reset the deadline so it is not forgotten. | வருந்துகிறேன். அதை மீண்டும் திறந்து, காலக்கெடுவை புதுப்பித்தேன், அது மறக்கப்படாது. | [ ] |
| `hf.verifySaveFail` | I could not save that. Please try again from the screen. | அதை சேமிக்க முடியவில்லை. தயவுசெய்து திரையில் இருந்து முயற்சிக்கவும். | [ ] |
| `hf.tellAnother` | Tell me another problem, or say stop. | வேறு பிரச்சனையை சொல்லுங்கள், அல்லது நிறுத்து என்று சொல்லுங்கள். | [ ] |
| `hf.verifyYesNo` | Please say yes if it was fixed, or no if it was not. | சரியாகிவிட்டது என்றால் ஆம், இல்லை என்றால் இல்லை என்று சொல்லுங்கள். | [ ] |
| `hf.needLocation` | I still need the location. Where is it? | இடம் இன்னும் தேவை. அது எங்கே உள்ளது? | [ ] |
| `hf.registered` | Registered. Your complaint ID is {id}. I will track it for you. Tell me another problem, ask for your list, or say stop. | பதிவு செய்யப்பட்டது. உங்கள் புகார் எண் {id}. நான் கண்காணிப்பேன். வேறு பிரச்சனை சொல்லலாம், பட்டியல் கேட்கலாம், அல்லது நிறுத்து என்று சொல்லலாம். | [ ] |
| `hf.registerFail` | Sorry, I couldn't register it. Please tap the confirm button, or say confirm again. | மன்னிக்கவும், பதிவு செய்ய முடியவில்லை. தயவுசெய்து உறுதி பொத்தானை தட்டவும், அல்லது மீண்டும் உறுதி என்று சொல்லுங்கள். | [ ] |
| `hf.nothingToSupport` | There is nothing nearby to support. Say confirm to file it. | அருகில் ஆதரிக்க எதுவும் இல்லை. பதிவு செய்ய உறுதி என்று சொல்லுங்கள். | [ ] |
| `hf.supported` | Done. I added your voice to {id}. It now gets higher priority. Tell me another problem, or say stop. | முடிந்தது. {id} எண்ணில் உங்கள் குரலை சேர்த்தேன். அது இப்போது அதிக முன்னுரிமை பெறும். வேறு பிரச்சனை சொல்லுங்கள், அல்லது நிறுத்து என்று சொல்லுங்கள். | [ ] |
| `hf.supportFail` | I couldn't add your voice. Please try again. | உங்கள் குரலை சேர்க்க முடியவில்லை. மீண்டும் முயற்சிக்கவும். | [ ] |
| `hf.locChanged` | Location changed. | இடம் மாற்றப்பட்டது. | [ ] |
| `hf.catChanged` | Category changed. | வகை மாற்றப்பட்டது. | [ ] |
| `hf.sevChanged` | Severity changed. | தீவிரம் மாற்றப்பட்டது. | [ ] |
| `hf.confirmHint` | Say confirm to file it, cancel to discard, or tell me what to change, like change location to Adyar. | பதிவு செய்ய உறுதி, நீக்க ரத்து, அல்லது என்ன மாற்றவேண்டும் என்று சொல்லுங்கள். | [ ] |
| `hf.clarifyCategory` | Is it a pothole, garbage or a streetlight problem? | அது குழி, குப்பை அல்லது தெரு விளக்கு பிரச்சனையா? | [ ] |
| `hf.clarifyFail` | Sorry, I still didn't get the category. Please use the buttons on the screen. | மன்னிக்கவும், வகையை இன்னும் புரிந்துகொள்ள முடியவில்லை. தயவுசெய்து திரையில் உள்ள பொத்தான்களை பயன்படுத்துங்கள். | [ ] |
| `hf.followUpAsk` | Shall I file the {category} too, at the same location? | அதே இடத்தில் {category} பதிவு செய்யவா? | [ ] |
| `hf.problemAt` | {category} at {where}, {severity} severity. | {where} இல் {category}, {severity} தீவிரம். | [ ] |
| `hf.alsoMentioned` | You also mentioned {also}. Report that next. | நீங்கள் {also} என்றும் கூறினீர்கள். அதை அடுத்து பதிவு செய்யலாம். | [ ] |
| `hf.gpsUseMyLocation` | Use my location | என் இடத்தைப் பயன்படுத்து | [ ] |
| `hf.gpsLocating` | Finding you… | உங்களைத் தேடுகிறேன்… | [ ] |
| `hf.gpsFound` | Using {area} | {area} பயன்படுத்தப்படுகிறது | [ ] |
| `hf.gpsOutOfRange` | You seem to be outside the areas we know — the location box is unchanged. | நீங்கள் நாங்கள் அறிந்த பகுதிகளுக்கு வெளியே இருக்கலாம் — இடப்பெட்டி மாறவில்லை. | [ ] |
| `hf.gpsDenied` | Location permission was denied. Type the street or area instead. | இட அனுமதி மறுக்கப்பட்டது. தெரு அல்லது பகுதியை தட்டச்சு செய்யவும். | [ ] |
| `hf.gpsTimeout` | We couldn't get your location in time. Type the street or area instead. | உங்கள் இடத்தை நேரத்தில் கண்டறிய முடியவில்லை. தெரு அல்லது பகுதியை தட்டச்சு செய்யவும். | [ ] |
| `hf.gpsUnavailable` | Location isn't available on this device. Type the street or area instead. | இந்த சாதனத்தில் இடம் கிடைக்கவில்லை. தெரு அல்லது பகுதியை தட்டச்சு செய்யவும். | [ ] |
| `hf.gpsChecking` | One moment, I am finding where you are. | ஒரு நிமிடம், நீங்கள் எங்கே இருக்கிறீர்கள் என்று கண்டறிகிறேன். | [ ] |
| `hf.gpsHere` | right here | இங்கே அருகில் | [ ] |
| `hf.gpsNearby` | about {m} metres away | சுமார் {m} மீட்டர் தொலைவில் | [ ] |
| `hf.gpsKm` | about {km} kilometres away | சுமார் {km} கிலோமீட்டர் தொலைவில் | [ ] |
| `hf.severityLOW` | low | குறைவு | [ ] |
| `hf.severityMEDIUM` | medium | நடுத்தரம் | [ ] |
| `hf.severityHIGH` | high | அதிகம் | [ ] |
| `hf.dupOne` | 1 person has already reported this nearby. Say add my voice to support it, or confirm to file a new one. | அருகில் 1 பேர் ஏற்கனவே இதை தெரிவித்துள்ளார். ஆதரவுக்கு என் குரலையும் சேர் என்று சொல்லுங்கள், அல்லது புதிதாக பதிவு செய்ய உறுதி என்று சொல்லுங்கள். | [ ] |
| `hf.dupMany` | {n} people have already reported this nearby. Say add my voice to support it, or confirm to file a new one. | அருகில் {n} பேர் ஏற்கனவே இதை தெரிவித்துள்ளனர். ஆதரவுக்கு என் குரலையும் சேர் என்று சொல்லுங்கள், அல்லது புதிதாக பதிவு செய்ய உறுதி என்று சொல்லுங்கள். | [ ] |
| `hf.sayConfirmOrChange` | Say confirm, or tell me what to change. | உறுதி என்று சொல்லுங்கள், அல்லது என்ன மாற்றவேண்டும் என்று சொல்லுங்கள். | [ ] |
| `hf.listNone` | You have no complaints yet. | இன்னும் உங்களுக்கு புகார்கள் இல்லை. | [ ] |
| `hf.listIntro` | You have {n} {plural}. | உங்களுக்கு {n} {plural} உள்ளன. | [ ] |
| `hf.complaintOne` | complaint | புகார் | [ ] |
| `hf.complaintMany` | complaints | புகார்கள் | [ ] |
| `hf.itemResolved` | resolved | தீர்க்கப்பட்டது | [ ] |
| `hf.itemLevel` | with level {n} of 4 | நிலை {n} / 4 இல் உள்ளது | [ ] |
| `hf.spokenPOTHOLE` | pothole | குழி பிரச்சனை | [ ] |
| `hf.spokenGARBAGE` | garbage problem | குப்பை பிரச்சனை | [ ] |
| `hf.spokenSTREETLIGHT` | streetlight problem | தெரு விளக்கு பிரச்சனை | [ ] |
| `hf.taUnavailable` | Hands-free needs a Tamil voice installed on this device for Tamil. It is on in English — switch the language to English to use it. | தமிழில் கையில்லாமல் பேசும் முறைக்கு இந்த சாதனத்தில் தமிழ் குரல் நிறுவப்பட வேண்டும். ஆங்கிலத்தில் இயங்குகிறது — மொழியை ஆங்கிலமாக மாற்றி பயன்படுத்துங்கள். | [ ] |

## NLP Rule Packs — Draft Vocabulary (`server/nlp/packs/{hi,kn,te}.js`)

> **Status: First draft — NOT reviewed by native speakers.**
> Seed and extended keywords, romanised forms, number words, postpositions, and hands-free command phrases below need native-speaker review.

| Pack | Category keywords | Spoken ID / digits | Commands & severity | Reviewed |
| --- | --- | --- | --- | --- |
| `hi` (`server/nlp/packs/hi.js`) | गड्ढा/गड्ढे/सड़क टूटी (`gaddha`, `sadak tooti`), कचरा/गंदगी/कूड़ा (`kachra`, `gandagi`), स्ट्रीट लाइट/बत्ती/लाइट बंद (`batti`, `light band`) | `सी एल`, शून्य–नौ (`shunya`–`nau`) | हाँ/ठीक है/पक्का, नहीं/रद्द/रुकें, दोबारा बोलो, ठीक हो गया/नहीं हुआ, मेरी शिकायतें, स्थिति, उच्च/मध्यम/कम, मेरा स्थान उपयोग करें | [ ] |
| `kn` (`server/nlp/packs/kn.js`) | ಗುಂಡಿ/ರಸ್ತೆ ಗುಂಡಿ (`gundi`, `raste gundi`), ಕಸ/ತ್ಯಾಜ್ಯ (`kasa`), ಬೀದಿ ದೀಪ/ಲೈಟ್ ಇಲ್ಲ (`beedi deepa`, `light illa`) | `ಸಿ ಎಲ್`, ಸೊನ್ನೆ–ಒಂಬತ್ತು (`sonne`–`ombattu`) | ಹೌದು/ಸರಿ/ಖಚಿತ, ಇಲ್ಲ/ಬೇಡ/ರದ್ದು/ನಿಲ್ಲಿಸು, ಮತ್ತೆ ಹೇಳಿ, ಸರಿಹೋಗಿದೆ/ಸರಿಹೋಗಿಲ್ಲ, ನನ್ನ ದೂರುಗಳು, ಕೊನೆಯ ದೂರು, ಹೆಚ್ಚು/ಮಧ್ಯಮ/ಕಡಿಮೆ, ನನ್ನ ಸ್ಥಳ ಬಳಸಿ | [ ] |
| `te` (`server/nlp/packs/te.js`) | గుంత/రోడ్డు గుంత (`guntha`), చెత్త/వ్యర్థాలు (`chetta`), వీధి దీపం/లైట్ (`veedhi deepam`) | `సి ఎల్`, సున్నా–తొమ్మిది (`sunna`–`tommidi`) | అవును/సరే/నిర్ధారించు, కాదు/వద్దు/రద్దు/ఆపు, మళ్లీ చెప్పు, సరిపోయింది/సరిపోలేదు, నా ఫిర్యాదులు, చివరి ఫిర్యాదు, ఎక్కువ/మధ్యస్థం/తక్కువ, నా స్థలాన్ని ఉపయోగించు | [ ] |

## Voice Modes, Script-Switch Chip & Spoken Digits (`src/i18n/{hi,ta,kn,te}.json` & `server/messages.js`)

> **Status: First draft — NOT reviewed by native speakers.**
> New voice-mode UI keys (`langName_*`, `switchToLang`, `onScreenPromptBanner`, `recognitionMissingTyped`, `handsFree*`), `hf.digit0`–`hf.digit9`, `hf.recUnsupported`, and localized server reply strings in `server/messages.js` (`hi`, `kn`, `te`) require native-speaker review.

| Area | Locales | Notes | Reviewed |
| --- | --- | --- | --- |
| UI voice mode & switch chip (`switchToLang`, `langName_*`, `onScreenPromptBanner`, `recognitionMissingTyped`, `handsFree*`) | `hi`, `ta`, `kn`, `te` | First-draft translations in `src/i18n/{hi,ta,kn,te}.json` | [ ] |
| `hf.digit0`–`hf.digit9`, `hf.recUnsupported` | `hi`, `ta`, `kn`, `te` | Spoken digit words and unsupported-recognition prompt | [ ] |
| Server spoken/display status & clarify replies (`server/messages.js`) | `hi`, `kn`, `te` | `LEVELS`, `CATEGORIES`, `TEXT.{askId,askIdDisplay,notFound,unknown,resolved,open,clarify}` | [ ] |

## Guided Judge Demo Scenario (`demo.*` keys & canned transcripts)

> **Status: First draft — NOT reviewed by native speakers.**
> The `demo.*` UI strings (`src/i18n/{hi,ta,kn,te}.json`) and the canned transcripts in `server/routes/demo.js` (`hi`, `ta`, `kn`, `te`) require native-speaker review.

| Area | Locales | Notes | Reviewed |
| --- | --- | --- | --- |
| `demo.*` UI keys (`src/i18n/{hi,ta,kn,te}.json`) | `hi`, `ta`, `kn`, `te` | 7-step overlay labels, controls, outbox & insights copy | [ ] |
| Canned demo transcripts (`server/routes/demo.js`) | `hi`, `ta`, `kn`, `te` | Sample phrases used by `POST /api/demo/scenario/start` | [ ] |

## Insights & Evidence Pages (`insights.*`, `evidence.*` in `src/i18n/{hi,ta,kn,te}.json`)

> **Status: First draft — NOT reviewed by native speakers.**
> The `insights.*` and `evidence.*` UI strings (`src/i18n/{hi,ta,kn,te}.json`) require native-speaker review.

| Area | Locales | Notes | Reviewed |
| --- | --- | --- | --- |
| `insights.*` chart, filter, export & map labels | `hi`, `ta`, `kn`, `te` | First-draft translations in `src/i18n/{hi,ta,kn,te}.json` | [ ] |
| `evidence.*` ("Measured, not claimed") labels | `hi`, `ta`, `kn`, `te` | Includes explicit "NOT measured: speech recognition accuracy" notice | [ ] |


## V2 Flows: Device Status, Place Disambiguation, Read Aloud & Error Recovery

> **Status: First draft — NOT reviewed by native speakers.**
> New `next`/`choiceFirst`/`choiceSecond` commands in `server/nlp/packs/{hi,ta,kn,te}.js`, `clarifyLocation`/`moreDeviceComplaints` in `server/messages.js`, and `src/i18n/{hi,ta,kn,te}.json` keys (`voiceNetworkError`, `micDeniedSpoken`, `noSpeechSpoken`, `voiceNetworkSpoken`, `didYouMeanPlace`, `readAloud`, `statusSpoken`, `statusResolvedSpoken`, `insights.coreStepsTitle`, `insights.coreStepsLine`, `insights.coreStepsNote`) require native-speaker review.

| Area | Locales | Notes | Reviewed |
| --- | --- | --- | --- |
| `commands.{next,choiceFirst,choiceSecond}` | `hi`, `ta`, `kn`, `te` | Native + romanised ordinals and "next" command (`server/nlp/packs/*.js`) | [ ] |
| `clarifyLocation` & `moreDeviceComplaints` | `hi`, `ta`, `kn`, `te` | `"Did you mean {x} or {y}?"` and multi-complaint device status suffix (`server/messages.js`) | [ ] |
| Spoken & visible recovery messages (`micDeniedSpoken`, `noSpeechSpoken`, `voiceNetworkSpoken`, `voiceNetworkError`) | `hi`, `ta`, `kn`, `te` | Distinct messages for `not-allowed`, `no-speech`, and `network` (`src/i18n/*.json`) | [ ] |
| Read aloud, disambiguation & core-steps UI (`readAloud`, `statusSpoken`, `statusResolvedSpoken`, `didYouMeanPlace`, `insights.coreSteps*`) | `hi`, `ta`, `kn`, `te` | Status/success read-aloud text and Insights core-step voice percentage (`src/i18n/*.json`) | [ ] |


## Round 2 Pages (`/pitch`, `/architecture`, `/risks`)

> **Status: First draft — NOT reviewed by native speakers.**
> The `pitch.*`, `arch.*`, and `risks.*` UI strings (`src/i18n/{hi,ta,kn,te}.json`) require native-speaker review before public release.

| Area | Locales | Notes | Reviewed |
| --- | --- | --- | --- |
| `pitch.*` 5 slides, QR & controls | `hi`, `ta`, `kn`, `te` | Resident pain, voice win, escalation, live proof & next steps | [ ] |
| `arch.*` pipeline nodes & fallbacks | `hi`, `ta`, `kn`, `te` | 10-stage flow + 5 fallback descriptions | [ ] |
| `risks.*` risk table headers & 8 rows | `hi`, `ta`, `kn`, `te` | Risk labels, status & code-backed mitigation summaries | [ ] |
