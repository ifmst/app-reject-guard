/*
 * 리젝가드 규칙셋
 * Apple App Store Review Guidelines / Google Play 정책 / Apple 프라이버시 매니페스트 요구사항 원문을
 * 기준으로 자체 작성했습니다. (방법론 참고: mjmirza/app-store-compliance, ORA 2.3 — 데이터 복제 아님)
 *
 * scan.when    : 모두 만족해야 '신호 있음' (AND of OR-groups)
 * scan.missing : 이 패턴이 없으면 문제. in이 plist/manifest/gradle이면 그 파일이 없을 땐 규칙을 건너뜀
 * scan.op      : 수치 비교·파일 존재처럼 정규식만으로 안 되는 판정
 */
window.RULES = [
  /* ─────────── Apple: 개인정보·권한 ─────────── */
  {
    id: 'APPLE-5.1.1-CAMERA', plat: 'apple', sev: 'critical',
    ref: 'App Store Review Guidelines 5.1.1(ii)',
    title: {
      ko: '카메라를 쓰는데 용도 설명(NSCameraUsageDescription)이 없습니다',
      en: 'Camera is used without NSCameraUsageDescription'
    },
    why: {
      ko: '카메라·마이크 같은 민감 권한은 Info.plist의 용도 문자열이 비어 있으면 업로드 단계에서 ITMS-90683으로 막히고, 심사에서도 5.1.1로 반려됩니다.',
      en: 'Sensitive permissions need a purpose string. An empty one blocks the upload (ITMS-90683) and fails 5.1.1 in review.'
    },
    fix: {
      ko: 'Info.plist에 <key>NSCameraUsageDescription</key><string>…</string>을 추가하고, 어떤 화면에서 무엇을 위해 쓰는지 한 문장으로 쓰세요. 예: "상품 사진을 촬영해 등록할 때 카메라를 사용합니다."',
      en: 'Add NSCameraUsageDescription with a sentence naming the screen and the reason, e.g. "Used to take photos for your product listing."'
    },
    scan: { when: [{ in: 'any', re: 'AVCaptureSession|UIImagePicker1Controller|UIImagePickerController|AVCaptureDevice|expo-camera|requestCameraPermission' }],
      missing: [{ in: 'plist', re: '<key>NSCameraUsageDescription</key>\\s*<string>(?!\\s*</string>)[^<]{4,}' }] }
  },
  {
    id: 'APPLE-5.1.1-MIC', plat: 'apple', sev: 'critical',
    ref: 'App Store Review Guidelines 5.1.1(ii)',
    title: { ko: '마이크를 쓰는데 NSMicrophoneUsageDescription이 없습니다', en: 'Microphone used without NSMicrophoneUsageDescription' },
    why: {
      ko: '녹음·통화·음성인식 API를 쓰면서 용도 문자열이 없으면 심사에서 바로 반려됩니다. 백그라운드 오디오 모드까지 켜 두면 사유 설명을 더 구체적으로 요구합니다.',
      en: 'Recording or voice APIs without a purpose string are rejected. Background audio mode draws extra scrutiny.'
    },
    fix: {
      ko: 'Info.plist에 NSMicrophoneUsageDescription을 추가하고 "음성 메모 녹음 시 사용"처럼 기능을 특정하세요. 실제로 녹음하지 않는다면 AVAudioSession 카테고리도 함께 정리하세요.',
      en: 'Add NSMicrophoneUsageDescription naming the feature, and remove the audio session category if you do not actually record.'
    },
    scan: { when: [{ in: 'any', re: 'AVAudioRecorder|AVAudioSession|requestRecordPermission|expo-av|RECORD_AUDIO' }],
      missing: [{ in: 'plist', re: '<key>NSMicrophoneUsageDescription</key>\\s*<string>(?!\\s*</string>)[^<]{4,}' }] }
  },
  {
    id: 'APPLE-5.1.1-PHOTOS', plat: 'apple', sev: 'critical',
    ref: 'App Store Review Guidelines 5.1.1(ii)',
    title: { ko: '사진 접근 권한 설명(NSPhotoLibraryUsageDescription)이 없습니다', en: 'Photo library used without a purpose string' },
    why: {
      ko: '사진 선택·저장 API를 쓰는데 용도 문자열이 비면 반려됩니다. 읽기만 할 때는 NSPhotoLibraryAddUsageDescription이 아니라 읽기용 키를 써야 합니다.',
      en: 'Picking or saving photos needs the matching purpose string; using the add-only key for reads is a common mistake.'
    },
    fix: {
      ko: '읽기: NSPhotoLibraryUsageDescription, 저장만: NSPhotoLibraryAddUsageDescription. 각각 어떤 화면에서 쓰는지 적으세요.',
      en: 'Add NSPhotoLibraryUsageDescription for reads and NSPhotoLibraryAddUsageDescription for saves, each naming the screen.'
    },
    scan: { when: [{ in: 'any', re: 'PHPickerViewController|UIImagePickerControllerSourceTypePhotoLibrary|expo-image-picker|requestMediaLibraryPermissions' }],
      missing: [{ in: 'plist', re: '<key>NSPhotoLibrary(Add)?UsageDescription</key>\\s*<string>(?!\\s*</string>)[^<]{4,}' }] }
  },
  {
    id: 'APPLE-5.1.1-CONTACTS', plat: 'apple', sev: 'critical',
    ref: 'App Store Review Guidelines 5.1.1(ii)',
    title: { ko: '연락처 접근 설명(NSContactsUsageDescription)이 없습니다', en: 'Contacts used without a purpose string' },
    why: {
      ko: '연락처는 가장 민감한 권한으로 취급됩니다. 용도 문자열이 없으면 반려되고, 있어도 "친구 찾기" 외 목적이면 데이터 최소화 위반으로 지적됩니다.',
      en: 'Contacts is treated as highly sensitive: the purpose string is mandatory and the use must be limited to the stated feature.'
    },
    fix: {
      ko: 'NSContactsUsageDescription에 실제 기능을 적고, 초대·친구 찾기 외 목적이면 권한 요청을 제거하세요.',
      en: 'Write the real feature in NSContactsUsageDescription; remove the request if it is not for invites or friend finding.'
    },
    scan: { when: [{ in: 'any', re: 'CNContactStore|expo-contacts|react-native-contacts|requestContactsPermission' }],
      missing: [{ in: 'plist', re: '<key>NSContactsUsageDescription</key>\\s*<string>(?!\\s*</string>)[^<]{4,}' }] }
  },
  {
    id: 'APPLE-5.1.1-LOCATION', plat: 'apple', sev: 'critical',
    ref: 'App Store Review Guidelines 5.1.1(ii), 5.1.5',
    title: { ko: '위치 접근 설명이 없거나 "항상 허용"만 선언되어 있습니다', en: 'Location purpose string missing, or only "always" is declared' },
    why: {
      ko: '위치를 쓰면서 NSLocationWhenInUseUsageDescription이 없으면 반려됩니다. NSLocationAlwaysAndWhenInUseUsageDescription만 있고 상시 사용 사유가 없으면 5.1.5에서 지적됩니다.',
      en: 'Without the when-in-use key it is rejected; declaring always-only without a continuous need draws a 5.1.5 finding.'
    },
    fix: {
      ko: '기본은 NSLocationWhenInUseUsageDescription으로 충분합니다. 백그라운드 위치가 정말 필요할 때만 Always 키와 화면 안내 문구를 추가하세요.',
      en: 'Start with NSLocationWhenInUseUsageDescription; add the Always key plus in-app explanation only if truly required.'
    },
    scan: { when: [{ in: 'any', re: 'CLLocationManager|requestWhenInUseAuthorization|expo-location|getCurrentPosition|ACCESS_FINE_LOCATION' }],
      missing: [{ in: 'plist', re: '<key>NSLocation(WhenInUse|AlwaysAndWhenInUse)?UsageDescription</key>\\s*<string>(?!\\s*</string>)[^<]{4,}' }] }
  },
  {
    id: 'APPLE-5.1.1-TRACKING', plat: 'apple', sev: 'critical',
    ref: 'App Store Review Guidelines 5.1.2, ATT',
    title: { ko: '광고·분석 SDK를 쓰는데 추적 설명(NSUserTrackingUsageDescription)이 없습니다', en: 'Ad or attribution SDK without NSUserTrackingUsageDescription' },
    why: {
      ko: 'IDFA에 접근하거나 서드파티 광고·어트리뷰션 SDK를 넣으면 추적 목적 문자열과 ATT 동의가 필요합니다. 추적하면서 ATT 프롬프트가 없으면 5.1.2 반려 1순위입니다.',
      en: 'Touching IDFA or shipping attribution SDKs requires the tracking string and an ATT prompt; missing it is a leading 5.1.2 rejection.'
    },
    fix: {
      ko: 'Info.plist에 NSUserTrackingUsageDescription을 추가하고, ATTrackingManager.requestTrackingAuthorization을 앱 흐름 안에서 호출하세요. 광고가 목적이 아니면 SDK를 빼는 것이 가장 안전합니다.',
      en: 'Add NSUserTrackingUsageDescription and call ATTrackingManager.requestTrackingAuthorization in flow. If you do not track, remove the SDK.'
    },
    scan: { when: [{ in: 'any', re: 'ASIdentifierManager|advertisingIdentifier|AppsFlyer|Adjust\\.|FBSDK|AppLovin|AdMob|admob|firebase-analytics|GoogleAnalytics' }],
      missing: [{ in: 'plist', re: '<key>NSUserTrackingUsageDescription</key>\\s*<string>(?!\\s*</string>)[^<]{4,}' }] }
  },
  {
    id: 'APPLE-5.1.2-ATT-PROMPT', plat: 'apple', sev: 'high',
    ref: 'App Store Review Guidelines 5.1.2',
    title: { ko: 'ATT 동의 요청 코드가 없습니다 (추적 권한 프롬프트)', en: 'No ATT authorization request in code' },
    why: {
      ko: '설명 문자열만 넣고 requestTrackingAuthorization을 호출하지 않으면 추적이 시작되지 않고, 별도 동의 화면을 만들었다면 5.1.2(iv)의 사전 안내 화면 규칙도 함께 봐야 합니다.',
      en: 'A purpose string without the authorization call means no consent; custom pre-prompts also fall under 5.1.2(iv).'
    },
    fix: {
      ko: 'ATTrackingManager.requestTrackingAuthorization(completionHandler:)를 첫 실행 흐름에서 호출하고, 거부해도 앱이 정상 동작하도록 분기하세요.',
      en: 'Call requestTrackingAuthorization and branch so the app still works when tracking is denied.'
    },
    scan: { when: [{ in: 'any', re: 'ASIdentifierManager|advertisingIdentifier|AppsFlyer|Adjust\\.|FBSDK|AppLovin' }],
      missing: [{ in: 'any', re: 'ATTrackingManager|requestTrackingAuthorization' }] }
  },
  {
    id: 'APPLE-5.1.1-GENERIC-PURPOSE', plat: 'apple', sev: 'high',
    ref: 'App Store Review Guidelines 5.1.1(ii)',
    title: { ko: '권한 용도 문구가 "더 나은 서비스 제공" 같은 모호한 표현입니다', en: 'Purpose strings are vague ("to improve your experience")' },
    why: {
      ko: '용도 문자열이 기능을 특정하지 않으면 심사자가 반려합니다. "앱 기능을 위해 필요합니다" 류는 반려 사유 문구로 자주 등장합니다.',
      en: 'Purpose strings that do not name a feature are rejected; boilerplate reason text is a recurring rejection line.'
    },
    fix: {
      ko: '각 용도 문구를 "○○ 화면에서 △△를 하기 위해 사용합니다" 형태로 바꾸세요. 한 문장에 기능 하나만 적습니다.',
      en: 'Rewrite each string as "Used on the X screen to do Y", one feature per string.'
    },
    scan: { when: [{ in: 'plist', re: '<string>[^<]*(더 나은 서비스|서비스 제공을 위해|앱 기능을 위해|원활한 서비스|for better (user )?experience|to improve (our|your) (service|experience)|앱을 개선)[^<]*</string>' }] }
  },
  {
    id: 'APPLE-ITMS-90683-EMPTY', plat: 'apple', sev: 'high',
    ref: 'App Store Connect ITMS-90683',
    title: { ko: '용도 설명 키는 있는데 값이 비어 있습니다', en: 'A purpose string key exists but its value is empty' },
    why: {
      ko: '빈 <string></string>은 없는 것과 같습니다. 업로드 단계에서 ITMS-90683 메일이 오고 빌드가 통과되지 않습니다.',
      en: 'An empty value counts as missing: upload fails with ITMS-90683.'
    },
    fix: {
      ko: 'Info.plist에서 빈 문자열을 실제 설명으로 채우세요. 앱에서 해당 권한을 쓰지 않는다면 키 자체를 삭제하는 편이 낫습니다.',
      en: 'Fill the empty value, or delete the key if the permission is not used.'
    },
    scan: { when: [{ in: 'plist', re: '<key>NS[A-Za-z]+UsageDescription</key>\\s*<string>\\s*</string>' }] }
  },
  {
    id: 'APPLE-5.1.1-DELETE-ACCOUNT', plat: 'apple', sev: 'critical',
    ref: 'App Store Review Guidelines 5.1.1(v)',
    title: { ko: '회원가입은 있는데 앱 안에서 계정 삭제가 불가능합니다', en: 'Account creation without in-app account deletion' },
    why: {
      ko: '계정을 만들 수 있는 앱은 앱 안에서 삭제 경로를 제공해야 합니다. 웹 페이지로만 안내하면 5.1.1(v) 반려입니다.',
      en: 'Apps that create accounts must offer deletion in the app; linking to a web page only is a 5.1.1(v) rejection.'
    },
    fix: {
      ko: '설정 화면에 "계정 삭제"를 만들고 deleteAccount API를 호출하세요. 삭제 범위와 처리 기간을 함께 안내하고, 재로그인 시 계정이 되살아나지 않도록 서버에서 완전 삭제하세요.',
      en: 'Add "Delete account" in settings calling a deleteAccount API, explain scope and timing, and make sure the account cannot come back on re-login.'
    },
    scan: { when: [{ in: 'any', re: 'createUserWithEmailAndPassword|signUp\\(|createAccount|FirebaseAuth|supabase\\.auth\\.signUp|registerUser|회원가입' }],
      missing: [{ in: 'any', re: 'deleteAccount|delete_account|deleteUser|account deletion|계정\\s*삭제|회원\\s*탈퇴' }] }
  },
  {
    id: 'APPLE-5.1.1-PRIVACY-POLICY', plat: 'apple', sev: 'high',
    ref: 'App Store Review Guidelines 5.1.1, 5.1.2',
    title: { ko: '개인정보처리방침 링크가 코드·설정에서 보이지 않습니다', en: 'No privacy policy link found in code or config' },
    why: {
      ko: '앱 안에서 닿을 수 있는 개인정보처리방침이 필요합니다. 메타데이터에만 있으면 5.1.1 지적 대상입니다.',
      en: 'A privacy policy must be reachable inside the app, not only in store metadata.'
    },
    fix: {
      ko: '설정 또는 첫 화면 하단에 개인정보처리방침 링크를 넣고, 수집 항목·보관 기간·문의처를 실제 동작과 일치시키세요.',
      en: 'Link the privacy policy from settings or the first screen, and match its content to actual data practice.'
    },
    scan: { when: [{ in: 'any', re: 'https://[a-z0-9.-]+' }],
      missing: [{ in: 'any', re: 'privacy|개인정보' }] }
  },
  {
    id: 'APPLE-PRIVACY-MANIFEST', plat: 'apple', sev: 'high',
    ref: 'Apple Privacy manifest (PrivacyInfo.xcprivacy) 요구사항',
    title: { ko: 'iOS 앱인데 PrivacyInfo.xcprivacy(프라이버시 매니페스트)가 없습니다', en: 'iOS app without PrivacyInfo.xcprivacy' },
    why: {
      ko: 'required reason API를 쓰는 앱과 서드파티 SDK는 프라이버시 매니페스트가 필요합니다. 없으면 업로드 후 ITMS-91053 메일을 받고 빌드가 막힙니다.',
      en: 'Apps and SDKs using required reason APIs need a manifest; without it uploads hit ITMS-91053.'
    },
    fix: {
      ko: '앱 타깃에 PrivacyInfo.xcprivacy를 추가하고 NSPrivacyAccessedAPITypes에 쓰는 카테고리(UserDefaults, FileTimestamp, SystemBootTime, DiskSpace, ActiveKeyboards)와 승인 사유 코드를 적으세요.',
      en: 'Add PrivacyInfo.xcprivacy with NSPrivacyAccessedAPITypes for the categories you use and their approved reason codes.'
    },
    scan: { when: [{ in: 'plist', re: '<key>CFBundleIdentifier</key>' }],
      missing: [{ in: 'file', re: 'PrivacyInfo\\.xcprivacy' }] }
  },
  {
    id: 'APPLE-REQUIRED-REASON-API', plat: 'apple', sev: 'high',
    ref: 'Apple TN3183 required reason API',
    title: { ko: 'required reason API를 쓰는데 매니페스트에 사유가 없습니다', en: 'Required reason API used without a manifest entry' },
    why: {
      ko: 'UserDefaults, 파일 타임스탬프, 시스템 부팅 시간, 디스크 공간, 활성 키보드 API는 사용 사유를 매니페스트에 적어야 합니다.',
      en: 'UserDefaults, file timestamps, boot time, disk space and active keyboards need declared reasons.'
    },
    fix: {
      ko: 'PrivacyInfo.xcprivacy의 NSPrivacyAccessedAPITypes에 NSPrivacyAccessedAPICategoryUserDefaults / CA92.1 같은 사유 코드를 추가하세요.',
      en: 'Declare e.g. NSPrivacyAccessedAPICategoryUserDefaults with reason code CA92.1 in NSPrivacyAccessedAPITypes.'
    },
    scan: { when: [{ in: 'any', re: 'UserDefaults|NSUserDefaults|systemUptime|mach_absolute_time|volumeAvailableCapacity|systemFreeSize' }],
      should: [{ in: 'privacy', re: 'NSPrivacyAccessedAPITypes' }] }
  },
  {
    id: 'APPLE-2.5.4-BACKGROUND', plat: 'apple', sev: 'high',
    ref: 'App Store Review Guidelines 2.5.4',
    title: { ko: '백그라운드 모드가 선언되어 있습니다 — 실제 사용 사유가 보여야 합니다', en: 'Background modes declared — the real use must be evident' },
    why: {
      ko: 'location·audio·voip 백그라운드 모드는 그 목적이 실제 기능으로 확인되어야 합니다. 선언만 하고 쓰지 않으면 2.5.4 지적입니다.',
      en: 'Background audio, location or VoIP must be backed by a real feature; declaring without using it is a 2.5.4 finding.'
    },
    fix: {
      ko: '필요 없는 모드는 Info.plist에서 제거하세요. 필요하면 심사 노트에 어떤 화면에서 왜 쓰는지 한 줄로 적으세요.',
      en: 'Remove unused modes; if needed, state the screen and reason in the review notes.'
    },
    scan: { when: [{ in: 'plist', re: 'UIBackgroundModes[\\s\\S]{0,200}<string>(audio|location|voip)</string>' }] }
  },

  /* ─────────── Apple: 기능·결제·완성도 ─────────── */
  {
    id: 'APPLE-2.1-STAGING', plat: 'apple', sev: 'critical',
    ref: 'App Store Review Guidelines 2.1',
    title: { ko: '스테이징·로컬 주소가 남아 있습니다', en: 'Staging or localhost hosts left in the build' },
    why: {
      ko: 'localhost, 127.0.0.1, staging, ngrok 주소가 들어간 빌드는 심사 중 기능이 죽어 2.1로 반려됩니다.',
      en: 'Builds pointing at localhost, staging or ngrok break during review and fail 2.1.'
    },
    fix: {
      ko: '모든 엔드포인트를 운영 도메인으로 바꾸고, 환경 분기는 빌드 설정으로만 처리하세요.',
      en: 'Point every endpoint at production and handle environments via build configuration only.'
    },
    scan: { when: [{ in: 'any', re: '(https?://)?(localhost|127\\.0\\.0\\.1|staging\\.|[a-z0-9-]+\\.ngrok\\.io|api\\.dev\\.|sandbox-api)' }] }
  },
  {
    id: 'APPLE-2.1-PLACEHOLDER', plat: 'apple', sev: 'high',
    ref: 'App Store Review Guidelines 2.1, 2.3',
    title: { ko: '플레이스홀더·TODO 문구가 남아 있습니다', en: 'Placeholder or TODO text left in the app' },
    why: {
      ko: 'lorem ipsum, TODO, example.com, 더미 데이터는 "미완성 앱" 반려 사유입니다.',
      en: 'Lorem ipsum, TODO markers, example.com and dummy data read as an unfinished app.'
    },
    fix: {
      ko: '실제 문구로 교체하고, 데모 데이터는 삭제하세요. 빌드에 남기려면 샘플 데이터임을 화면에서 밝히세요.',
      en: 'Replace with real copy and remove demo data, or label it as sample data on screen.'
    },
    scan: { when: [{ in: 'any', re: 'lorem ipsum|Lorem Ipsum|TODO:|FIXME|example\\.com|placeholder text|테스트용\\s*문구|더미\\s*데이터' }] }
  },
  {
    id: 'APPLE-2.3.1-HIDDEN', plat: 'apple', sev: 'high',
    ref: 'App Store Review Guidelines 2.3.1',
    title: { ko: '숨은 기능·디버그 메뉴로 보이는 코드가 있습니다', en: 'Hidden or debug feature code detected' },
    why: {
      ko: '심사 중 숨겨 두는 기능은 "심사 우회"로 간주되어 2.3.1 반려입니다. 앱 리뷰는 "숨은 기능 금지"를 명시합니다.',
      en: 'Features hidden from review are treated as review circumvention under 2.3.1.'
    },
    fix: {
      ko: '디버그 메뉴·비밀 진입 경로를 릴리스 빌드에서 제거하거나, 정식 기능으로 노출하고 심사 노트에 설명하세요.',
      en: 'Strip debug menus and secret entry points from release builds, or expose them and explain in review notes.'
    },
    scan: { when: [{ in: 'any', re: 'devMenu|debugMenu|secretScreen|hiddenMenu|__dev_menu|비밀\\s*메뉴' }] }
  },
  {
    id: 'APPLE-2.5.1-PRIVATE-API', plat: 'apple', sev: 'critical',
    ref: 'App Store Review Guidelines 2.5.1',
    title: { ko: '비공개 API 사용으로 보이는 코드가 있습니다', en: 'Possible private API usage' },
    why: {
      ko: '문서화되지 않은 _UI 계열 셀렉터나 비공개 클래스 접근은 2.5.1 위반이며 자동 검사에서 걸립니다.',
      en: 'Undocumented _UI selectors or private class access violate 2.5.1 and are caught by static checks.'
    },
    fix: {
      ko: '공개 API로 대체하세요. 런타임 셀렉터 호출로 우회하지 마세요.',
      en: 'Replace with public APIs; do not route around it with runtime selector calls.'
    },
    scan: { when: [{ in: 'any', re: 'NSClassFromString\\("@|_UICreate|setValue:[^\\n]{0,40}forKey:@"_|performSelector:NSSelectorFromString' }] }
  },
  {
    id: 'APPLE-3.1.1-EXTERNAL-PAY', plat: 'apple', sev: 'high',
    ref: 'App Store Review Guidelines 3.1.1, 3.1.3',
    title: { ko: '디지털 상품을 외부 결제로 판매하는 경로가 보입니다', en: 'External payment path for digital goods' },
    why: {
      ko: '앱 안에서 쓰는 디지털 콘텐츠·구독은 인앱 결제가 원칙입니다. 외부 결제 유도는 3.1.1 반려 사유이며, 리더 앱·지역 예외는 별도 조건이 있습니다.',
      en: 'Digital content and subscriptions must use in-app purchase; external checkout is a 3.1.1 rejection unless a specific exception applies.'
    },
    fix: {
      ko: '디지털 상품은 StoreKit으로 전환하세요. 실물 상품·외부 서비스라면 3.1.3(예: 실물 배송, 1:1 서비스)에 해당하는지 확인하고 심사 노트에 근거를 적으세요.',
      en: 'Move digital goods to StoreKit. For physical goods or person-to-person services, confirm 3.1.3 applies and note it for review.'
    },
    scan: { when: [{ in: 'any', re: 'paypal\\.com|checkout\\.stripe\\.com|js\\.stripe\\.com|tosspayments|kakaopay\\.com|external[- ]?purchase' }],
      should: [{ in: 'any', re: 'StoreKit|SKPaymentQueue|Product\\.products|react-native-iap' }] }
  },
  {
    id: 'APPLE-3.1.1-IAP-MISSING', plat: 'apple', sev: 'high',
    ref: 'App Store Review Guidelines 3.1.1',
    title: { ko: '유료 기능이 있는데 인앱 결제 구현이 보이지 않습니다', en: 'Paid features without in-app purchase' },
    why: {
      ko: '구독·프리미엄·크레딧 판매를 표시하면서 StoreKit 호출이 없으면 결제 우회로 판단됩니다.',
      en: 'Advertising subscriptions or credits without StoreKit reads as payment circumvention.'
    },
    fix: {
      ko: 'StoreKit 2의 Product.products / purchase()를 붙이고, 상품 ID·가격은 App Store Connect와 일치시키세요.',
      en: 'Wire StoreKit 2 Product.products and purchase(), and match product IDs and prices to App Store Connect.'
    },
    scan: { when: [{ in: 'any', re: '구독|프리미엄|유료\\s*플랜|subscription|premium plan|credits' }],
      should: [{ in: 'any', re: 'StoreKit|SKPaymentQueue|Product\\.products|react-native-iap|RevenueCat' }] }
  },
  {
    id: 'APPLE-3.1.2-RESTORE', plat: 'apple', sev: 'high',
    ref: 'App Store Review Guidelines 3.1.2',
    title: { ko: '구독 복원(restore) 기능이 없습니다', en: 'No restore purchases flow' },
    why: {
      ko: '자동 갱신 구독에는 "구매 복원"이 필요합니다. 없으면 3.1.2 지적입니다.',
      en: 'Auto-renewable subscriptions require a restore mechanism.'
    },
    fix: {
      ko: '설정 화면에 "구매 복원" 버튼을 만들고 AppStore.sync() 또는 restoreCompletedTransactions()를 호출하세요.',
      en: 'Add a Restore Purchases action calling AppStore.sync() or restoreCompletedTransactions().'
    },
    scan: { when: [{ in: 'any', re: 'autoRenewable|SKProduct|subscription|구독' }],
      should: [{ in: 'any', re: 'restore|AppStore\\.sync|restoreCompletedTransactions' }] }
  },
  {
    id: 'APPLE-4.8-SIWA', plat: 'apple', sev: 'high',
    ref: 'App Store Review Guidelines 4.8',
    title: { ko: '서드파티 로그인이 있는데 Sign in with Apple이 없습니다', en: 'Third-party login without Sign in with Apple' },
    why: {
      ko: '구글·페이스북·카카오 같은 외부 로그인을 제공하면 Sign in with Apple도 함께 제공해야 합니다(예외 조건 있음).',
      en: 'Offering third-party sign-in generally requires Sign in with Apple, with narrow exceptions.'
    },
    fix: {
      ko: 'ASAuthorizationAppleIDProvider 또는 expo-apple-authentication으로 Apple 로그인을 추가하세요. 자사 계정만 쓰는 앱이면 해당 없음입니다.',
      en: 'Add Apple sign-in via ASAuthorizationAppleIDProvider or expo-apple-authentication; not needed if you only use your own accounts.'
    },
    scan: { when: [{ in: 'any', re: 'GoogleSignin|GoogleSignIn|FBSDKLogin|KakaoSDK|naveridlogin|expo-auth-session' }],
      missing: [{ in: 'any', re: 'ASAuthorizationAppleIDProvider|appleAuth|expo-apple-authentication|SignInWithApple' }] }
  },
  {
    id: 'APPLE-1.2-UGC', plat: 'apple', sev: 'high',
    ref: 'App Store Review Guidelines 1.2',
    title: { ko: '사용자 콘텐츠 기능에 신고·차단 장치가 없습니다', en: 'User content without report or block tools' },
    why: {
      ko: '게시물·댓글·채팅이 있으면 신고, 차단, 연락처 노출 방지 장치가 필요합니다. 없으면 1.2 반려입니다.',
      en: 'UGC needs reporting, blocking and contact filtering; missing them is a 1.2 rejection.'
    },
    fix: {
      ko: '게시물·댓글마다 신고와 사용자 차단을 넣고, 신고 처리 시간과 결과를 안내하세요. 24시간 내 대응 체계를 심사 노트에 적으면 통과율이 올라갑니다.',
      en: 'Add report and block on posts and comments, state response times, and describe moderation in the review notes.'
    },
    scan: { when: [{ in: 'any', re: 'createPost|uploadPhoto|addComment|community|feed|댓글|게시글' }],
      missing: [{ in: 'any', re: 'report|blockUser|신고|차단' }] }
  },
  {
    id: 'APPLE-4.2-WEBVIEW', plat: 'apple', sev: 'high',
    ref: 'App Store Review Guidelines 4.2',
    title: { ko: '웹뷰만 감싼 앱으로 보입니다', en: 'Looks like a webview wrapper' },
    why: {
      ko: '웹사이트를 그대로 띄우는 앱은 "최소 기능" 미달로 반려됩니다. 푸시, 오프라인, 카메라 등 앱다운 기능이 필요합니다.',
      en: 'A plain website wrapper fails minimum functionality; native capability is required.'
    },
    fix: {
      ko: '푸시 알림, 오프라인 캐시, 네이티브 공유·카메라 같은 앱 고유 기능을 넣고 심사 노트에 근거를 적으세요.',
      en: 'Add push, offline caching or native sharing, and explain the native value in review notes.'
    },
    scan: { when: [{ in: 'any', re: 'WKWebView|react-native-webview|WebView\\(' }],
      missing: [{ in: 'any', re: 'push|notification|offline|cache|Camera|AVFoundation' }] }
  },
  {
    id: 'APPLE-2.5.2-OTA', plat: 'apple', sev: 'medium',
    ref: 'App Store Review Guidelines 2.5.2, 3.3.2',
    title: { ko: 'OTA 업데이트로 기능을 바꾸는 구조입니다', en: 'OTA updates that can change behaviour' },
    why: {
      ko: '해석된 코드를 내려받아 앱의 주 목적을 바꾸면 2.5.2 위반입니다. JS 번들 수준의 OTA는 조건부 허용입니다.',
      en: 'Downloading code that changes the app\u2019s primary purpose violates 2.5.2; JS-bundle OTA is conditionally allowed.'
    },
    fix: {
      ko: 'OTA는 버그 수정·문구 변경 범위로 제한하고, 심사 노트에 그 경계를 적으세요. 네이티브 기능 변경은 정식 업데이트로 배포하세요.',
      en: 'Limit OTA to fixes and copy changes, state that boundary in review notes, and ship native changes as releases.'
    },
    scan: { when: [{ in: 'any', re: 'CodePush|react-native-code-push|expo-updates|hot ?update' }] }
  },
  {
    id: 'APPLE-1.4.1-MEDICAL', plat: 'apple', sev: 'high',
    ref: 'App Store Review Guidelines 1.4.1',
    title: { ko: '의료·진단 표현이 있습니다 — 근거와 면책이 필요합니다', en: 'Medical or diagnostic claims need evidence and disclaimers' },
    why: {
      ko: '진단·치료·처방을 표현하면 의료기기 규제와 1.4.1 심사 대상입니다. 근거 없는 효능 표현은 반려 사유입니다.',
      en: 'Diagnosis or treatment claims fall under medical device rules and 1.4.1; unevidenced claims are rejected.'
    },
    fix: {
      ko: '"진단"을 "기록·참고"로 바꾸고, 의료진 상담 안내와 데이터 출처를 넣으세요. 의료기기 해당 여부를 심사 노트에 밝히세요.',
      en: 'Soften "diagnose" to "track" or "reference", add a consult-your-doctor notice, and state device status in review notes.'
    },
    scan: { when: [{ in: 'any', re: '진단|처방|치료법|diagnos(e|is)|cure |medical advice' }] }
  },
  {
    id: 'APPLE-3.1.3-CRYPTO', plat: 'apple', sev: 'high',
    ref: 'App Store Review Guidelines 3.1.3, 5.1.1',
    title: { ko: '가상자산 관련 기능으로 보입니다', en: 'Crypto or wallet functionality detected' },
    why: {
      ko: '지갑·거래소·토큰 판매는 지역 제한과 라이선스 요구가 붙습니다. 국내 서비스면 특정금융정보법 신고 여부도 확인해야 합니다.',
      en: 'Wallets, exchanges and token sales carry regional licensing requirements.'
    },
    fix: {
      ko: '서비스 국가를 명시하고 필요한 라이선스·신고 정보를 심사 노트에 첨부하세요. 토큰 판매·현금화 기능은 제거하거나 별도 앱으로 분리하세요.',
      en: 'Declare supported regions, attach licence details for review, and separate or remove token sale and cash-out features.'
    },
    scan: { when: [{ in: 'any', re: 'bitcoin|ethereum|wallet address|privateKey|crypto exchange|가상자산|코인\\s*지갑' }] }
  },

  /* ─────────── Google Play ─────────── */
  {
    id: 'ANDROID-TARGET-SDK', plat: 'google', sev: 'critical',
    ref: 'Google Play target API level requirement (2026-08-31 이후 API 36)',
    title: { ko: 'targetSdkVersion이 36 미만입니다', en: 'targetSdkVersion is below 36' },
    why: {
      ko: '2026년 8월 31일부터 신규 앱과 업데이트 모두 Android 16(API 36) 이상을 타깃해야 제출됩니다. 연장 신청은 2026년 11월 1일까지였습니다.',
      en: 'Since 31 Aug 2026, new apps and updates must target Android 16 (API 36).'
    },
    fix: {
      ko: 'build.gradle의 targetSdk를 36으로 올리고 Android 16 동작 변경(edge-to-edge 강제, 예측형 뒤로가기 기본)을 점검하세요.',
      en: 'Raise targetSdk to 36 and check Android 16 behaviour changes (edge-to-edge, predictive back).'
    },
    scan: { op: 'targetSdkBelow', n: 36 }
  },
  {
    id: 'ANDROID-AD-ID', plat: 'google', sev: 'high',
    ref: 'Google Play Advertising ID policy',
    title: { ko: '광고 SDK를 쓰는데 AD_ID 권한 선언이 없습니다', en: 'Ads SDK without the AD_ID permission' },
    why: {
      ko: '광고 ID를 쓰는 앱은 com.google.android.gms.permission.AD_ID를 선언해야 하고, 선언하면 Data safety에 광고 ID 수집을 적어야 합니다.',
      en: 'Apps using the advertising ID must declare AD_ID and reflect it in Data safety.'
    },
    fix: {
      ko: 'AndroidManifest.xml에 <uses-permission android:name="com.google.android.gms.permission.AD_ID"/>를 추가하고 Data safety를 갱신하세요. 광고 ID가 필요 없으면 SDK에서 제거하세요.',
      en: 'Add the AD_ID permission and update Data safety, or remove advertising ID usage from the SDK.'
    },
    scan: { when: [{ in: 'any', re: 'play-services-ads|admob|applovin|unity-ads|ironsource' }],
      missing: [{ in: 'manifest', re: 'com\\.google\\.android\\.gms\\.permission\\.AD_ID' }] }
  },
  {
    id: 'ANDROID-ACCOUNT-DELETION', plat: 'google', sev: 'critical',
    ref: 'Google Play account deletion requirement',
    title: { ko: '계정 삭제 경로가 앱과 웹에 모두 없습니다', en: 'No account deletion route in app or web' },
    why: {
      ko: '계정을 만들 수 있는 앱은 앱 안 삭제 경로와 웹 삭제 요청 페이지(플레이 콘솔에 등록)를 제공해야 합니다. 없으면 정책 위반으로 앱이 내려갈 수 있습니다.',
      en: 'Apps with accounts must offer in-app deletion and a web deletion URL registered in Play Console.'
    },
    fix: {
      ko: '앱 설정에 삭제 메뉴를 만들고, 삭제 요청 웹 페이지를 만든 뒤 Play Console > 데이터 보안에 URL을 등록하세요.',
      en: 'Add an in-app delete action, publish a web deletion page, and register the URL in Data safety.'
    },
    scan: { when: [{ in: 'any', re: 'createUserWithEmailAndPassword|signUp|createAccount|FirebaseAuth|회원가입' }],
      missing: [{ in: 'any', re: 'deleteAccount|delete_account|deleteUser|계정\\s*삭제|회원\\s*탈퇴' }] }
  },
  {
    id: 'ANDROID-MANAGE-EXTERNAL', plat: 'google', sev: 'critical',
    ref: 'Google Play All files access permission policy',
    title: { ko: 'MANAGE_EXTERNAL_STORAGE 권한을 요청합니다', en: 'Requests MANAGE_EXTERNAL_STORAGE' },
    why: {
      ko: '모든 파일 접근 권한은 파일 관리자·백업 같은 제한된 용도만 허용되고, 선언 양식과 심사를 통과해야 합니다. 일반 앱은 거의 반려됩니다.',
      en: 'All-files access is limited to file managers and backup tools and needs a declaration; most apps are rejected.'
    },
    fix: {
      ko: 'MediaStore, Storage Access Framework(ACTION_OPEN_DOCUMENT), 앱 전용 저장소로 바꾸세요. 정말 필요하면 Play Console에서 선언하고 사용 사유를 증명하세요.',
      en: 'Switch to MediaStore, SAF or app-specific storage; declare and justify only if unavoidable.'
    },
    scan: { when: [{ in: 'manifest', re: 'MANAGE_EXTERNAL_STORAGE' }] }
  },
  {
    id: 'ANDROID-QUERY-ALL', plat: 'google', sev: 'high',
    ref: 'Google Play package visibility policy',
    title: { ko: 'QUERY_ALL_PACKAGES 권한을 요청합니다', en: 'Requests QUERY_ALL_PACKAGES' },
    why: {
      ko: '설치된 앱 전체 목록은 제한된 용도(백신, 런처 등)만 허용됩니다. 일반 앱은 선언 사유를 요구받고 반려될 수 있습니다.',
      en: 'Full package visibility is restricted to specific app types and needs justification.'
    },
    fix: {
      ko: '<queries>로 필요한 패키지만 지정하세요. 정말 전체 조회가 필요하면 선언 양식과 함께 사유를 제출하세요.',
      en: 'Declare only the packages you need with <queries>, or submit the declaration form.'
    },
    scan: { when: [{ in: 'manifest', re: 'QUERY_ALL_PACKAGES' }] }
  },
  {
    id: 'ANDROID-BG-LOCATION', plat: 'google', sev: 'critical',
    ref: 'Google Play background location policy',
    title: { ko: '백그라운드 위치 권한을 요청합니다', en: 'Requests background location' },
    why: {
      ko: '백그라운드 위치는 핵심 기능이 그 자체일 때만 허용되고, 별도 선언과 동의 화면, Data safety 반영이 필요합니다.',
      en: 'Background location is allowed only when it is core to the app, with declaration, consent and Data safety disclosure.'
    },
    fix: {
      ko: '포그라운드 위치로 충분한지 먼저 판단하세요. 필요하면 Play Console 선언, 앱 내 별도 동의, 상단 안내를 갖추세요.',
      en: 'Prefer foreground location; if unavoidable, add the Play declaration, separate consent and visible notice.'
    },
    scan: { when: [{ in: 'manifest', re: 'ACCESS_BACKGROUND_LOCATION' }] }
  },
  {
    id: 'ANDROID-SMS-CALL', plat: 'google', sev: 'critical',
    ref: 'Google Play SMS and Call Log permissions policy',
    title: { ko: 'SMS·통화 기록 권한을 요청합니다', en: 'Requests SMS or Call Log permissions' },
    why: {
      ko: 'SMS·통화 기록 권한은 기본 SMS 앱, 통화 앱 등 극히 제한된 용도만 허용됩니다. 대부분의 앱은 반려됩니다.',
      en: 'SMS and Call Log permissions are limited to default handler apps and a few exceptions.'
    },
    fix: {
      ko: 'OTP 자동 입력은 SMS Retriever API로, 통화 기능은 기본 앱 등록으로 해결하세요. 권한 자체를 제거하는 것이 가장 안전합니다.',
      en: 'Use the SMS Retriever API for OTP and default-handler roles for calling; removing the permission is safest.'
    },
    scan: { when: [{ in: 'manifest', re: 'READ_SMS|RECEIVE_SMS|READ_CALL_LOG|WRITE_CALL_LOG' }] }
  },
  {
    id: 'ANDROID-CLEARTEXT', plat: 'google', sev: 'high',
    ref: 'Google Play security and Data safety',
    title: { ko: '평문 HTTP 통신이 허용되어 있습니다', en: 'Cleartext HTTP is allowed' },
    why: {
      ko: 'usesCleartextTraffic=true 또는 http 엔드포인트는 사용자 데이터 보안 지적과 함께 스토어 정책 위반이 됩니다.',
      en: 'Cleartext traffic risks user data and is flagged under security policy.'
    },
    fix: {
      ko: 'HTTPS로 전환하고 usesCleartextTraffic를 false로 두세요. 불가피하면 network_security_config로 특정 도메인만 제한하세요.',
      en: 'Move to HTTPS, set usesCleartextTraffic=false, or restrict specific domains with network_security_config.'
    },
    scan: { when: [{ in: 'any', re: 'usesCleartextTraffic="true"|https?://(?!schemas\\.|www\\.w3\\.)[a-z0-9-]+\\.[a-z0-9-]+\\.(com|net|kr|io|co|dev)(?=/|:|"|\\s|$)' }] }
  },
  {
    id: 'ANDROID-EXPORTED', plat: 'google', sev: 'critical',
    ref: 'Android 12+ component export requirement',
    title: { ko: 'android:exported 선언이 빠졌습니다 (Android 12+ 설치 실패)', en: 'Missing android:exported (fails on Android 12+)' },
    why: {
      ko: 'intent-filter가 있는 컴포넌트는 android:exported를 명시해야 하며, 없으면 빌드/설치 단계에서 실패합니다.',
      en: 'Components with intent filters must declare android:exported or the build fails.'
    },
    fix: {
      ko: '런처 액티비티는 android:exported="true", 내부 컴포넌트는 "false"로 명시하세요.',
      en: 'Set exported="true" for the launcher activity and "false" for internal components.'
    },
    scan: { when: [{ in: 'manifest', re: '<activity[^>]*>\\s*<intent-filter' }],
      missing: [{ in: 'manifest', re: 'android:exported=' }] }
  },
  {
    id: 'ANDROID-DEBUGGABLE', plat: 'google', sev: 'critical',
    ref: 'Google Play release build requirement',
    title: { ko: '디버그 가능 상태로 보입니다', en: 'App appears debuggable' },
    why: {
      ko: 'android:debuggable="true"는 릴리스 빌드에서 허용되지 않습니다.',
      en: 'android:debuggable="true" must not ship in a release build.'
    },
    fix: { ko: 'release 빌드에서 debuggable을 제거하고 minify·서명 설정을 확인하세요.', en: 'Remove debuggable from release builds and check signing and minification.' },
    scan: { when: [{ in: 'manifest', re: 'android:debuggable="true"' }] }
  },
  {
    id: 'ANDROID-POST-NOTIF', plat: 'google', sev: 'medium',
    ref: 'Android 13 notification permission',
    title: { ko: '알림을 쓰는데 POST_NOTIFICATIONS 권한이 없습니다', en: 'Notifications without POST_NOTIFICATIONS' },
    why: {
      ko: 'Android 13(API 33) 이상에서는 알림 권한을 런타임에 요청해야 하며, 매니페스트 선언이 없으면 알림이 전달되지 않습니다.',
      en: 'Android 13+ needs the runtime notification permission and the manifest entry.'
    },
    fix: { ko: 'POST_NOTIFICATIONS를 선언하고 요청 시점에 이유를 안내하세요.', en: 'Declare POST_NOTIFICATIONS and explain the request in context.' },
    scan: { when: [{ in: 'any', re: 'NotificationManager|expo-notifications|FirebaseMessaging|pushNotification' }],
      missing: [{ in: 'manifest', re: 'POST_NOTIFICATIONS' }] }
  },
  {
    id: 'ANDROID-BILLING', plat: 'google', sev: 'high',
    ref: 'Google Play Payments policy',
    title: { ko: '디지털 상품을 외부 PG로 결제하는 구조입니다', en: 'Digital goods via external payment provider' },
    why: {
      ko: '앱 내 디지털 콘텐츠·구독은 Google Play 결제를 써야 합니다. 외부 PG 직접 호출은 결제 정책 위반입니다(지역별 예외 있음).',
      en: 'In-app digital content must use Play Billing; external providers violate payments policy outside specific programmes.'
    },
    fix: { ko: 'Play Billing Library로 전환하고, 실물 상품만 외부 결제를 유지하세요.', en: 'Move to Play Billing and keep external checkout only for physical goods.' },
    scan: { when: [{ in: 'any', re: 'com\\.android\\.billingclient|play-billing|react-native-iap' }],
      should: [{ in: 'any', re: 'BillingClient|queryProductDetails' }] }
  },
  {
    id: 'ANDROID-AI-CONTENT', plat: 'google', sev: 'high',
    ref: 'Google Play AI-generated content policy',
    title: { ko: 'AI 생성 콘텐츠를 다루는데 신고·필터 장치가 안 보입니다', en: 'AI-generated content without flagging controls' },
    why: {
      ko: '생성형 AI로 사용자에게 콘텐츠를 보여주는 앱은 부적절한 출력을 앱 안에서 신고할 수 있어야 합니다.',
      en: 'Apps showing generative AI output must let users flag offensive content in-app.'
    },
    fix: { ko: '출력물마다 "신고" 버튼을 넣고, 금지 주제 필터와 대응 절차를 심사 노트에 적으세요.', en: 'Add a report action per output and document filtering and response in the listing.' },
    scan: { when: [{ in: 'any', re: 'openai|gemini|anthropic|claude|stable-diffusion|replicate|huggingface' }],
      missing: [{ in: 'any', re: 'report|신고|flag|moderation' }] }
  },
  {
    id: 'ANDROID-ACCESSIBILITY', plat: 'google', sev: 'medium',
    ref: 'Google Play accessibility / user experience',
    title: { ko: '텍스트 크기가 dp로 고정되어 있습니다', en: 'Text sizes hardcoded in dp' },
    why: { ko: 'dp로 글자 크기를 고정하면 시스템 글자 크기 설정이 무시되어 접근성 지적을 받습니다.', en: 'Fixing text size in dp ignores system font scaling.' },
    fix: { ko: 'sp 단위로 바꾸고 최소 터치 영역 48dp를 확보하세요.', en: 'Use sp and keep 48dp touch targets.' },
    scan: { when: [{ in: 'any', re: 'textSize="\\d+(\\.\\d+)?dp"' }] }
  },
  {
    id: 'ANDROID-HEALTH-CONNECT', plat: 'google', sev: 'high',
    ref: 'Google Play Health Connect policy',
    title: { ko: '건강 데이터 접근 권한이 있습니다', en: 'Health data access detected' },
    why: { ko: 'Health Connect 권한은 선언 양식과 개인정보처리방침 내 명시가 필요합니다.', en: 'Health Connect needs a declaration and explicit privacy policy coverage.' },
    fix: { ko: 'Play Console의 건강 데이터 선언을 제출하고, 처리방침에 수집 항목과 제3자 제공 여부를 적으세요.', en: 'Submit the health data declaration and document collection in the policy.' },
    scan: { when: [{ in: 'manifest', re: 'health\\.permission|HealthConnect' }] }
  },

  /* ─────────── 앱인토스 미니앱 (자체 체크리스트) ─────────── */
  {
    id: 'TOSS-EXTERNAL-PAY', plat: 'toss', sev: 'critical',
    ref: '앱인토스 미니앱 심사 체크(자체 정리)',
    title: { ko: '미니앱에서 외부 PG를 직접 호출합니다', en: 'Mini app calls an external payment gateway' },
    why: { ko: '미니앱 결제는 토스가 제공하는 결제 흐름을 써야 합니다. 외부 PG 직결은 심사에서 결제 정책 위반으로 반려됩니다.', en: 'Mini-app payments must use the Toss flow; direct PG calls are rejected.' },
    fix: { ko: '토스 미니앱 결제 API로 교체하고, 상품 정보·가격은 토스 콘솔 상품과 일치시키세요.', en: 'Switch to the Toss mini-app payment API and match prices to the console.' },
    scan: { when: [{ in: 'any', re: 'toss|토스|미니앱|miniapp|앱인토스' }, { in: 'any', re: 'tosspayments|checkout\\.stripe\\.com|paypal|kakaopay\\.com|inicis|nicepay' }] }
  },
  {
    id: 'TOSS-OUTLINK', plat: 'toss', sev: 'high',
    ref: '앱인토스 미니앱 심사 체크(자체 정리)',
    title: { ko: '미니앱 밖으로 나가는 결제·다운로드 유도 링크가 있습니다', en: 'Outbound links pushing payment or downloads' },
    why: { ko: '미니앱 흐름을 끊고 외부 브라우저로 보내 결제·설치를 유도하면 심사에서 반려됩니다.', en: 'Sending users outside the mini app for payment or installs is rejected.' },
    fix: { ko: '외부 이동 링크를 제거하거나, 안내 문구로만 남기고 모든 결제·설치는 미니앱 안에서 끝내세요.', en: 'Remove outbound links and complete payments and installs inside the mini app.' },
    scan: { when: [{ in: 'any', re: 'toss|토스|미니앱|miniapp|앱인토스' }, { in: 'any', re: 'window\\.open\\(|target="_blank"|location\\.href\\s*=\\s*["\']https?://' }] }
  },
  {
    id: 'TOSS-PRIVACY', plat: 'toss', sev: 'critical',
    ref: '앱인토스 미니앱 심사 체크(자체 정리)',
    title: { ko: '이용약관·개인정보처리방침 링크가 없습니다', en: 'No terms or privacy policy link' },
    why: { ko: '미니앱도 서비스 운영 주체, 약관, 개인정보 처리방침이 화면에서 닿아야 합니다. 없으면 심사에서 반려됩니다.', en: 'Mini apps need reachable operator, terms and privacy policy.' },
    fix: { ko: '설정 화면에 약관과 개인정보처리방침 링크를 넣고, 사업자 정보(상호·대표·연락처)를 표시하세요.', en: 'Add terms and policy links plus business operator details.' },
    scan: { when: [{ in: 'any', re: 'miniapp|미니앱|앱인토스|toss' }],
      missing: [{ in: 'any', re: 'privacy|개인정보|terms|이용약관' }] }
  },
  {
    id: 'TOSS-PURPOSE', plat: 'toss', sev: 'medium',
    ref: '앱인토스 미니앱 심사 체크(자체 정리)',
    title: { ko: '첫 화면이 스플래시·로그인뿐입니다', en: 'First screen is only a splash or login' },
    why: { ko: '미니앱은 진입 즉시 서비스 목적이 보여야 합니다. 로그인 벽만 있으면 "내용 확인 불가"로 반려됩니다.', en: 'The mini app must show its purpose immediately; login walls get rejected.' },
    fix: { ko: '첫 화면에 핵심 기능 미리보기를 두고, 로그인은 실제로 필요할 때 요청하세요.', en: 'Preview the core feature first and ask for login only when needed.' },
    scan: { when: [{ in: 'any', re: 'SplashScreen|splash|로그인\\s*후\\s*이용' }, { in: 'any', re: 'toss|토스|미니앱|miniapp|앱인토스' }] }
  }
];
