/* ==========================================================================
   AFTER BURN: EVERYTHING YOU CAN EDIT IS IN THIS FILE
   --------------------------------------------------------------------------
   - Change only what sits between the quote marks "like this".
   - Keep the quote marks and the comma at the end of each line.
   - Every line comes twice: en (English) and ko (Korean).
   - {name} is swapped for the guest's name. Leave the curly brackets alone.
   ========================================================================== */

window.AFTERBURN = {

  /* ---------- 1. THE PARTY ------------------------------------------------ */
  party: {
    date:    { en: "Wed 30 Dec 2026",  ko: "2026년 12월 30일 수요일" },
    // Short versions, printed beside the big title. Keep them short or they won't fit.
    posterDate:  { en: "Wed 30 Dec",   ko: "12월 30일 수요일" },
    posterHours: { en: "9pm till 3am", ko: "밤 9시~새벽 3시" },
    hours:   { en: "9pm till 3am",     ko: "밤 9시부터 새벽 3시까지" },
    venue:   { en: "Lion, Hannam",     ko: "한남동 라이온" },
    address: { en: "4F, 631-5, Hannam-dong, Yongsan-gu, Seoul",
               ko: "서울 용산구 한남동 631-5, 4층" },

    // For the calendar button, in Seoul time: year month day T hour minute second.
    // If you change these, change the same times in the file afterburn.ics too.
    calendarStart: "20261230T210000",
    calendarEnd:   "20261231T030000",
  },

  /* ---------- 1b. LINE-UP, MAP, INSTAGRAM --------------------------------- */
  // Names with "art" use the lettering from the poster. To add someone new,
  // write { name: "New Name" } and it prints in a matching font.
  lineup: [
    { name: "Gene",    art: "name-gene" },
    { name: "Baker",   art: "name-baker" },
    { name: "Aki Jun", art: "name-akijun" },
    { name: "Kyle",    art: "name-kyle" },
    { name: "Dasty",   art: "name-dasty" },
    { name: "Sein",    art: "name-sein" },
  ],
  mapLink:   "https://map.naver.com/p/search/%EC%84%9C%EC%9A%B8%20%EC%9A%A9%EC%82%B0%EA%B5%AC%20%ED%95%9C%EB%82%A8%EB%8F%99%20631-5",
  brandInstagram:    "https://www.instagram.com/burnscorp",
  /* ---------- 1c. MUSIC --------------------------------------------------- */
  // Plays by default. Guests stop it with the little deck at the top.
  // To change the song: put the file in the "snd" folder and write its name here.
  // Only a song you are allowed to use: your own, a DJ's with their OK, or one marked free to use.
  music: {
    file:   "snd/vogue.m4a",       // "VOGUE", our own track
    loop:   [],                    // seconds to repeat between, like [10, 70]. [] repeats the whole song
    volume: 0.38,                  // 0 is silent, 1 is full
  },

  ignitionInstagram: "https://www.instagram.com/ignitionunit",

  /* ---------- 1c. THE SHOP ------------------------------------------------ */
  shop: {
    // The coupon code from your store. While it is empty, guests are told it's coming.
    couponCode: "",
    // was = normal price, now = party price, in won, without commas.
    // photos: first one shows, the second appears when a guest taps the clothes.
    items: [
      { name: "Horizon Waffle Knit Long Sleeve", colour: { en: "Charcoal", ko: "차콜" }, was: 67000, now: 40200, ink: "cyan",
        photos: ["ls-char-back", "ls-char-front"],
        link: "https://burnscorporeal.com/product/horizon-waffle-knt-long-sleeve/24/category/25/display/1/" },
      { name: "Origin Waffle Knit Long Sleeve", colour: { en: "White", ko: "화이트" }, was: 67000, now: 40200, ink: "pink",
        photos: ["ls-white-back", "ls-white-front"],
        link: "https://burnscorporeal.com/product/origin-waffle-knit-long-sleeve/17/category/25/display/1/" },
      { name: "Origin Light Weight Hoodie", colour: { en: "Black", ko: "블랙" }, was: 97000, now: 58200, ink: "red",
        photos: ["hood-back", "hood-front"],
        link: "https://burnscorporeal.com/product/origin-light-weight-hoodie-black/9/category/24/display/1/" },
      { name: "Origin Light Weight Jogger", colour: { en: "Black", ko: "블랙" }, was: 77000, now: 46200, ink: "cyan",
        photos: ["jog-back", "jog-front"],
        link: "https://burnscorporeal.com/product/origin-light-weight-jogger-black/14/category/27/display/1/" },
      { name: "Horizon Cap", colour: { en: "Navy/Silver", ko: "네이비/실버" }, was: 49000, now: 29400, ink: "red",
        photos: ["cap-navy"],
        link: "https://burnscorporeal.com/product/horizon-cap-navysilver/22/category/28/display/1/" },
      { name: "Horizon Cap", colour: { en: "Charcoal/Yellow", ko: "차콜/옐로" }, was: 49000, now: 29400, ink: "pink",
        photos: ["cap-char"],
        link: "https://burnscorporeal.com/product/horizon-cap-charcoalyellow/21/category/28/display/1/" },
    ],
  },

  /* ---------- 1d. THE TEAM BOARD ------------------------------------------ */
  // The board shows once this many people have signed up. 0 shows it from the start.
  board: {
    showFrom: 0,
    leaders: {                     // the team leader at the top of each list. "instagram" is the account name, without the @
      flame: { name: { en: "Burns Corporeal", ko: "번즈 코퍼리얼" }, instagram: "burnscorp" },
      lion:  { name: { en: "Hannam Lion", ko: "한남 라이온" }, instagram: "music_bar_lion_seoul" },
    },
  },

  /* ---------- 2. WHERE SIGN-UPS GO ---------------------------------------- */
  // Paste the Google web address between the quotes. While it is empty the site
  // runs in test mode: it looks real, but nobody is added to a list.
  signupAddress: "",

  /* ---------- 3. PRIVACY NOTE --------------------------------------------- */
  privacy: {
    deleteBy: { en: "31 January 2027", ko: "2027년 1월 31일" },
    contact:  "@burnscorp",
    contactLink: "https://www.instagram.com/burnscorp",
  },

  /* ---------- 4. EVERY LINE ON THE SCREEN --------------------------------- */
  words: {

    // Arrival
    getOnList:  { en: "Get my ticket", ko: "티켓 받기" },
    skip:       { en: "한국어",            ko: "English" },

    // Pick your host
    pickTitle:  { en: "Who's walking you in?", ko: "누구랑 들어갈까요?" },
    flameName:  { en: "Team Fire", ko: "팀 파이어" },
    lionName:   { en: "Team Lion", ko: "팀 라이온" },
    goBack:     { en: "Back",      ko: "뒤로" },
    flamePicked:{ en: "Good. I run hot.", ko: "좋아, 뜨겁게 가보자" },
    lionPicked: { en: "Knew it.",         ko: "그럴 줄 알았어" },

    // The ticket you fill in
    signTitle:  { en: "Sign your ticket", ko: "티켓 정보 입력" },
    name:       { en: "Name",  ko: "이름" },
    phone:      { en: "Phone", ko: "전화번호" },
    email:      { en: "Email", ko: "이메일" },
    insta:      { en: "Instagram", ko: "인스타그램" },
    agree:      { en: "Keep my details for the guest list", ko: "(필수) 개인정보 수집\u2060·\u2060이용 동의" },
    agreeMore:  { en: "What we keep", ko: "자세히 보기" },
    agreeText:  {
      en: "Burns Corporeal keeps your name, phone, email and Instagram handle to run the guest list, check you in at the door and show who's coming on this site. They sit in a Google Sheet, on Google's servers outside Korea, that only we open, and we delete them by {deleteBy}. You can say no, but then we can't put you on the list. Your name and team also show in the guest list on this site, for anyone to see. Your phone, email and Instagram handle never do. To be taken off either, message {contact}.",
      ko: "번즈(Burns Corporeal)는 게스트 명단 관리, 입장 확인, 게스트 리스트 공개를 위해 이름, 전화번호, 이메일, 인스타그램 아이디를 수집합니다. 수집한 정보는 해외(Google) 서버의 스프레드시트에 보관되며 담당자만 열람할 수 있고, {deleteBy}까지 모두 파기합니다. 동의하지 않으실 수 있으나, 이 경우 명단 등록이 어렵습니다. 이름과 팀은 이 사이트의 게스트 리스트에 공개되며, 전화번호, 이메일, 인스타그램 아이디는 공개되지 않습니다. 명단이나 게스트 리스트에서 삭제를 원하시면 {contact}로 연락 주세요.",
    },
    print:      { en: "Print my ticket", ko: "티켓 발급" },
    printing:   { en: "Printing…", ko: "발급 중…" },
    back:       { en: "Swap host", ko: "캐릭터 변경" },

    // If something is missing
    needName:   { en: "The door needs a name.", ko: "이름을 입력해 주세요." },
    needPhone:  { en: "That's not a full phone number.", ko: "전화번호를 정확히 입력해 주세요." },
    needEmail:  { en: "That email needs an @ and a dot.", ko: "이메일 주소를 다시 확인해 주세요." },
    needIg:     { en: "That's not an Instagram handle.", ko: "인스타그램 아이디를 다시 확인해 주세요." },
    needAgree:  { en: "Tick this so we can add you.", ko: "개인정보 수집\u2060·\u2060이용에 동의해 주세요." },
    jam:        { en: "Paper jam. Nothing's lost, just press print again.", ko: "잠시 문제가 생겼어요. 입력한 내용은 그대로 있으니 한 번 더 눌러 주세요." },

    // Your ticket, printed
    passTitle:  { en: "You're in, {name}.",   ko: "{name}님, 티켓 발급 완료!" },
    passAgain:  { en: "Back for more, {name}?", ko: "{name}님, 다시 오셨네요." },
    passHint:   { en: "Show this at the door.\nFirst 50 in Burns get a goodie bag.", ko: "입구에서 이 화면을 보여 주세요.\n번즈 착용 시 선착순 50분 구디백 증정" },
    saveTicket: { en: "Save my ticket", ko: "티켓 저장" },
    storyPost:  { en: "Put it on my Story", ko: "인스타 스토리 업로드" },
    storyWait:  { en: "Making your video… {n}%", ko: "영상 만드는 중… {n}%" },
    storyShare: { en: "Share to Story", ko: "스토리에 공유" },
    storySave:  { en: "Save the video", ko: "영상 저장" },
    storyPick:  { en: "Pick Instagram next.", ko: "공유 창에서 Instagram 선택" },
    storyMove:  { en: "Save it, send it to your phone, post it to your Story.", ko: "저장한 영상을 폰으로 옮겨 스토리에 올려 주세요." },
    storyLine:  { en: "See you in Hannam on the 30th", ko: "30일, 한남에서 만나요" },                   // big line on the Story picture
    storyHold:  { en: "Press and hold to save it, then post it to your Story.", ko: "이미지를 길게 눌러 저장한 뒤 스토리에 올려 주세요." },
    storyOpen:  { en: "Open Instagram", ko: "인스타그램 열기" },
    calendar:   { en: "Add to calendar", ko: "캘린더 추가" },
    calGoogle:  { en: "Google Calendar",  ko: "구글 캘린더" },
    calApple:   { en: "Apple and others", ko: "애플 캘린더 등" },
    hold:       { en: "Press and hold the picture to save it.", ko: "이미지를 길게 눌러 저장해 주세요." },
    close:      { en: "Close",            ko: "닫기" },
    notYou:     { en: "Not you? Start over", ko: "본인이 아닌가요? 처음부터 다시" },
    admit:      { en: "Admit",            ko: "입장" },
    testMode:   { en: "Test mode: nobody is added to the list yet.", ko: "테스트 모드: 명단에 저장되지 않아요." },

    // The discount, said before anyone signs up
    perk:       { en: "+ 40% off Burns", ko: "+ 번즈 40% 할인" },
    perkSign:   { en: "Your 40% off comes with the ticket.", ko: "티켓을 받으면 40% 할인 코드도 드려요." },

    // Follow us. {ig} turns into a link to Instagram.
    follow:     { en: "Follow @burnscorp", ko: "@burnscorp 팔로우" },
    followPass: { en: "Follow {ig} for a gift at the door.", ko: "{ig} 팔로우하면 입구에서 선물 증정" },
    followShop: { en: "Follow {ig} for a gift at the door.", ko: "{ig} 팔로우하면 입구에서 선물 증정" },
    followFoot: { en: "Follow {ig}", ko: "{ig} 팔로우" },

    // Sound
    musicOn:    { en: "Play", ko: "재생" },
    musicOff:   { en: "Stop", ko: "정지" },
    musicPlay:  { en: "Play music", ko: "음악 재생" },      // read aloud by screen readers
    musicStop:  { en: "Stop music", ko: "음악 정지" },

    toBelow:    { en: "Free goods, line-up, map", ko: "굿즈 선물 · 라인업 · 위치" },
    toShop:     { en: "The shop just opened", ko: "할인 스토어가 열렸어요" },

    // The shop
    shopTitle:  { en: "40%\u00a0off it\u00a0all", ko: "전\u00a0상품 40%\u00a0할인" },
    shopTitleLocked: { en: "40%\u00a0off with\u00a0a ticket", ko: "티켓\u00a0받고 40%\u00a0할인" },
    shopLocked: { en: "Red is the ticket price.", ko: "빨간 가격이 할인가예요." },
    shopOpen:   { en: "Enter your code at checkout.", ko: "결제할 때 할인 코드를 입력해 주세요." },
    tagLocked:  { en: "with a ticket", ko: "티켓 받으면" },
    tagNudge:   { en: "Ticket first", ko: "티켓 먼저 받기" },
    stickShop:  { en: "Get 40% off", ko: "티켓 받고 40% 할인" },
    won:        { en: "won", ko: "원" },
    buy:        { en: "Get it", ko: "구매하기" },
    turn:       { en: "Turn it round", ko: "뒷면 보기" },
    flip:       { en: "Flip it", ko: "뒤집기" },
    codeLabel:  { en: "Your 40% code", ko: "번즈 40% 할인 코드" },
    codeCopy:   { en: "Tap to copy", ko: "코드 복사" },
    codeCopied: { en: "Copied", ko: "복사 완료" },
    codeUntil:  { en: "Until 6 Jan, one use each.", ko: "1월 6일까지 · 1인 1회" },
    codeSoon:   { en: "Your discount code is on its way. Check back here.", ko: "할인 코드는 곧 공개돼요. 이 페이지에서 확인해 주세요." },

    // Line-up
    lineTitle:  { en: "Line-up", ko: "라인업" },
    ignition:   { en: "Ignition\u00a0Unit\u00a0is\u00a0in!", ko: "이그니션 유닛 참여!" },

    // The team board
    boardTitle: { en: "Guest\u00a0list", ko: "게스트\u00a0리스트" },
    teamFire:   { en: "Team Fire", ko: "팀 파이어" },
    teamLion:   { en: "Team Lion", ko: "팀 라이온" },
    boardMore:  { en: "+ {n} more", ko: "외 {n}명" },
    boardOpen:  { en: "See everyone", ko: "전체 보기" },
    boardLess:  { en: "Show less", ko: "접기" },
    boardLead:  { en: "Team leader", ko: "팀장" },
    boardMe:    { en: "You", ko: "나" },
    flameCheerLabel: { en: "Cheer for Team Fire", ko: "팀 파이어 응원하기" },   // read aloud by screen readers
    lionCheerLabel:  { en: "Cheer for Team Lion", ko: "팀 라이온 응원하기" },
    flameCheer: { en: ["Team Fire!", "Hotter!", "Push!"], ko: ["팀 파이어 가자!", "더 뜨겁게!", "밀어!"] },
    lionCheer:  { en: ["Team Lion!", "Roar!", "Not today."], ko: ["팀 라이온 가자!", "어흥!", "어림없지"] },

    // Free things
    freeTitle:  { en: "Nobody leaves empty-handed", ko: "현장 이벤트" },
    bagStamp:   { en: "first", ko: "선착순" },
    bagTitle:   { en: "First 50 in Burns get a goodie bag", ko: "번즈 착용 시 구디백 증정" },
    infoDress:  { en: "Burns Corporeal", ko: "Burns Corporeal" },   // the landing poster's small print
    infoWhere:  { en: "Lion, Hannam", ko: "한남 라이온" },
    dressCode:  { en: "Dress code: Burns", ko: "드레스코드: 번즈" },
    bagText:    { en: "Packed with limited-run Burns.", ko: "선착순 50분께 한정판 굿즈를 드려요." },
    bagTap:     { en: "Tap the bag", ko: "가방을 눌러 보세요" },
    bagShake:   { en: "Shake the goodie bag", ko: "구디백 흔들기" },          // read aloud by screen readers
    giftStamp:  { en: "for", ko: "참석자" },
    giftBig:    { en: "ALL", ko: "전원" },
    giftTitle:  { en: "A gift for everyone who comes", ko: "참석자 전원 선물 증정" },
    giftText:   { en: "Show us you follow at the door.", ko: "입구에서 팔로우 화면을 보여 주세요." },
    signOff:    { en: "off", ko: "할인" },                                      // the tag the flame holds up in the shop

    // The Instagram badge at the top of the first screen
    igSay1:     { en: "Follow & show us at the door", ko: "팔로우하고 인증하면" },
    igSay2:     { en: "Free Burns goods, on\u00a0the\u00a0night", ko: "현장에서 번즈 굿즈 증정" },
    igTag:      { en: "Free", ko: "굿즈" },

    // Finding it
    whereTitle: { en: "It's on the fourth floor", ko: "4층으로 올라오세요" },
    whereText:  { en: "Got a ticket? You're in.", ko: "티켓만 보여 주시면 바로 입장할 수 있어요." },
    map:        { en: "Open Naver Map", ko: "네이버 지도 열기" },
    taxi:       { en: "For your taxi driver", ko: "택시 기사님께 보여 주세요" },
    copy:       { en: "Copy", ko: "주소 복사" },
    credit:     { en: "Powered by Burns\u00a0Corporeal, with\u00a0不眠遊戯ライオン", ko: "Powered by Burns\u00a0Corporeal, with\u00a0不眠遊戯ライオン" },

    // ----- What the hosts say. The site is polite, these two are not. -----
    // Keep each one under about 18 letters or it won't fit the bubble.
    pokeUs:     { en: "Poke us.", ko: "찔러봐" },
    // A line with @burnscorp in it turns into a link to Instagram.
    lionSays:   { en: ["Hey!", "Follow @burnscorp", "That tickles.", "Careful, I bite."], ko: ["야!", "@burnscorp 팔로우해", "간지러워", "나 문다?"] },
    flameSays:  { en: ["Hot, hot, hot.", "Follow @burnscorp", "Now press and hold.", "Mind your finger."], ko: ["앗 뜨거", "@burnscorp 팔로우해", "이번엔 꾹 눌러 봐", "손 데어!"] },
    askMusic:   { en: "Tap for music.", ko: "눌러 봐, 음악 틀어 줄게" },
    lionPurr:   { en: "Don't stop.", ko: "계속해" },              // stroke the lion side to side
    flameWind:  { en: "Wait for it…", ko: "기다려…" },            // hold the flame down
    flameGo:    { en: "Whoosh!", ko: "화르륵!" },                 // ...and let go
    lionMe:     { en: "Me.", ko: "나!" },                        // while you choose
    flameMe:    { en: "No, me.", ko: "아냐, 나야" },
    niceName:   { en: "Hi, {name}.", ko: "{name}, 반가워" },      // after the name
    niceLong:   { en: "Great name.", ko: "이름 좋네" },
    notLooking: { en: "Not looking.", ko: "안 볼게" },            // eyes shut for the phone number
    ready:      { en: "Print it!", ko: "준비 끝!" },                 // ticket filled in
    blazeLocked:{ en: ["Get a ticket. I'll do the rest.", "I burn prices.", "Follow @burnscorp"], ko: ["티켓 받으면 내가 태워 줄게", "가격은 내가 태워", "@burnscorp 팔로우해"] },
    blazeOpen:  { en: ["All me.", "Follow @burnscorp", "You're welcome."], ko: ["내가 다 태웠어", "@burnscorp 팔로우해", "고맙지?"] },
    lionBag:    { en: ["Wear Burns.", "Guess what's in it?", "Only 50 bags."], ko: ["번즈 입고 와", "뭐 들었게?", "구디백 딱 50개"] },
    lightsOut:  { en: "Who hit the lights?", ko: "누가 불 껐어?" },
    lightsOn:   { en: "There you are.",      ko: "아, 눈부셔" },
  },

};
