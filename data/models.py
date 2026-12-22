#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Source of truth for the Osha Trade catalogue.
Every model's numbers come from the manufacturer's own datasheet (Uniview PDFs in
this build). Price is never stored: the site renders "السعر عند الطلب".
Writes data/catalogue.json, which build.js reads.
"""
import json, os, io

HERE = os.path.dirname(os.path.abspath(__file__))

BRANDS = [
    dict(id="uniview", name_en="Uniview", name_ar="يوني فيو",
         tag_en="Authorised Uniview (UNV) distributor — IP cameras, HD analog cameras, NVR and XVR recorders",
         tag_ar="موزع معتمد يونيفيو (UNV) — كاميرات IP وكاميرات أنالوج HD ومسجلات NVR وXVR",
         desc_en="Authorised Uniview (UNV) distributor. The full line: 5MP IP cameras, analog turret and bullet cameras with TVI/AHD/CVI/CVBS output, and NVR/XVR recorders from 4 to 32 channels.",
         desc_ar="موزع معتمد يونيفيو (UNV). خط يوني فيو الكامل: كاميرات IP بدقة 5 ميجابكسل، كاميرات توريت وبوليت أنالوج بخرج TVI/AHD/CVI/CVBS، ومسجلات NVR وDVR هجينة من 4 قنوات لحد 32 قناة."),
    dict(id="zkteco", name_en="ZKTeco", name_ar="زد كي تيكو",
         tag_en="Time attendance and access control terminals",
         tag_ar="أجهزة الحضور والانصراف والتحكم في الدخول",
         desc_en="Fingerprint and face terminals for attendance, payroll hours and door access: USB models, TCP/IP network models, and devices with a screen and camera.",
         desc_ar="أجهزة بصمة ووجه للحضور والانصراف وحساب ساعات العمل والتحكم في دخول الأبواب: موديلات USB، وموديلات شبكة TCP/IP، وأجهزة بشاشة وكاميرا."),
    dict(id="tplink", name_en="TP-Link", name_ar="تي بي لينك",
         tag_en="Routers, range extenders, switches, adapters",
         tag_ar="راوترات، مقويات شبكة، سويتشات، وكروت شبكة",
         desc_en="TP-Link networking: wireless and ADSL routers, range extenders, PoE and unmanaged switches, and network adapters.",
         desc_ar="خط TP-Link الكامل: راوترات لاسلكية وADSL، مقويات شبكة، سويتشات PoE وعادية، وكروت ومحولات شبكة."),
    dict(id="tapo", name_en="Tapo", name_ar="تابو",
         tag_en="Wi-Fi home cameras from TP-Link's Tapo line",
         tag_ar="كاميرات منزلية واي فاي من خط Tapo من TP-Link",
         desc_en="Tapo Wi-Fi home cameras: plug-in and battery models with night vision, motion alerts and recording to a memory card.",
         desc_ar="كاميرات Tapo المنزلية بالواي فاي: موديلات بالكهرباء وبالبطارية، رؤية ليلية، تنبيهات حركة، وتسجيل على كارت ميموري."),
    dict(id="mercusys", name_en="Mercusys", name_ar="ميركوسيس",
         tag_en="Cameras, switches, extenders and adapters",
         tag_ar="كاميرات، سويتشات، مقويات، ومحولات شبكة",
         desc_en="The Mercusys line: surveillance cameras, switches, range extenders and adapters, the economical side of the same group as TP-Link.",
         desc_ar="خط ميركوسيس: كاميرات مراقبة، سويتشات، مقويات شبكة، ومحولات، الجانب الاقتصادي من نفس مجموعة TP-Link."),
]

CATS = [
    dict(id="ip-cameras", brand="uniview", name_ar="كاميرات IP", name_en="IP Cameras",
         desc_ar="كاميرات شبكة بدقة 5 ميجابكسل، PoE، تسجيل على كارت ميموري أو على الـNVR.",
         desc_en="Network cameras at 5MP with PoE, recording to a memory card or to the NVR."),
    dict(id="hd-cameras", brand="uniview", name_ar="كاميرات أنالوج HD (AHD/TVI)", name_en="HD Analog Cameras (AHD/TVI)",
         desc_ar="كاميرات توريت وبوليت بخرج BNC تدعم TVI / AHD / CVI / CVBS وتتوصل على مسجلات DVR الهجينة (XVR).",
         desc_en="Turret and bullet cameras with BNC output supporting TVI / AHD / CVI / CVBS, wired to hybrid DVR (XVR) recorders."),
    dict(id="nvr", brand="uniview", name_ar="مسجلات NVR", name_en="NVR Recorders",
         desc_ar="مسجلات شبكة لتسجيل كاميرات IP — من 4 قنوات لحد 32 قناة.",
         desc_en="Network recorders for IP cameras, from 4 channels up to 32."),
    dict(id="xvr", brand="uniview", name_ar="مسجلات DVR هجين (XVR)", name_en="Hybrid DVR Recorders (XVR)",
         desc_ar="مسجلات DVR هجينة تجمع الكاميرات الأنالوج وكاميرات IP على جهاز واحد.",
         desc_en="Hybrid DVR recorders that take analog cameras and IP cameras on one box."),
    dict(id="time-attendance", brand="zkteco", name_ar="الحضور والانصراف", name_en="Time Attendance",
         desc_ar="أجهزة بصمة لتسجيل حضور الموظفين وساعات العمل.",
         desc_en="Fingerprint terminals that log staff attendance and working hours."),
    dict(id="access-control", brand="zkteco", name_ar="أكسس كنترول (بصمة ووجه)", name_en="Access Control (Fingerprint & Face)",
         desc_ar="أجهزة أكسس كنترول لدخول الأبواب بالوجه والبصمة والكارت.",
         desc_en="Access control terminals for door entry using face, fingerprint and card."),
    dict(id="tapo-cameras", brand="tapo", name_ar="كاميرات Tapo", name_en="Tapo Cameras",
         desc_ar="كاميرات مراقبة منزلية من Tapo — Wi-Fi، رؤية ليلية، وكشف حركة.",
         desc_en="Tapo home cameras with Wi-Fi, night vision and motion detection."),
    dict(id="routers", brand="tplink", name_ar="راوترات", name_en="Routers",
         desc_ar="راوترات لاسلكية وراوترات ADSL/VDSL.",
         desc_en="Wireless routers and ADSL/VDSL routers."),
    dict(id="extenders", brand="tplink", name_ar="مقويات الشبكة", name_en="Range Extenders",
         desc_ar="مقويات Wi-Fi لتوسيع التغطية في المنزل أو المكتب.",
         desc_en="Wi-Fi range extenders that widen coverage at home or in the office."),
    dict(id="switches", brand="tplink", name_ar="سويتشات", name_en="Switches",
         desc_ar="سويتشات شبكة عادية وسويتشات PoE لتغذية الكاميرات.",
         desc_en="Unmanaged switches and PoE switches that power the cameras."),
    dict(id="adapters", brand="tplink", name_ar="كروت ومحولات شبكة", name_en="Adapters",
         desc_ar="كروت Wi-Fi USB ومحولات شبكة.",
         desc_en="USB Wi-Fi adapters and network adapters."),
    dict(id="m-cameras", brand="mercusys", name_ar="كاميرات", name_en="Cameras",
         desc_ar="كاميرات مراقبة Mercusys.", desc_en="Mercusys surveillance cameras."),
    dict(id="m-switches", brand="mercusys", name_ar="سويتشات", name_en="Switches",
         desc_ar="سويتشات شبكة Mercusys.", desc_en="Mercusys network switches."),
    dict(id="m-extenders", brand="mercusys", name_ar="مقويات", name_en="Extenders",
         desc_ar="مقويات شبكة Mercusys.", desc_en="Mercusys range extenders."),
    dict(id="m-adapters", brand="mercusys", name_ar="محولات", name_en="Adapters",
         desc_ar="محولات شبكة Mercusys.", desc_en="Mercusys adapters."),
]

# --- label pairs: (label_ar, label_en) -------------------------------------
LB = dict(
    type=("النوع", "Type"), res=("الدقة", "Resolution"), maxres=("أقصى دقة", "Max resolution"),
    sensor=("الحساس", "Sensor"), lens=("العدسة", "Lens"), aov=("زاوية الرؤية", "Angle of view"),
    night=("الرؤية الليلية", "Night vision"), out=("الخرج", "Video output"),
    comp=("الضغط", "Compression"), audio=("الصوت", "Audio"), power=("الطاقة", "Power"),
    prot=("الحماية", "Protection"), dim=("الأبعاد", "Dimensions"), weight=("الوزن", "Weight"),
    env=("بيئة التشغيل", "Operating environment"), ch=("القنوات", "Channels"),
    bw=("معدل البيانات", "Bandwidth"), storage=("التخزين", "Storage"),
    vout=("مخارج الفيديو", "Video output"), net=("الشبكة", "Network"),
    usb=("USB", "USB"), smart=("الذكاء", "Analytics"), osd=("قائمة OSD", "OSD"),
    mount=("التثبيت", "Mount"), rec=("دقة التسجيل", "Recording resolution"), iface=("الواجهة", "Interface"),
    analog_in=("مدخلات الفيديو الأنالوج", "Analog video input"),
    surge=("حماية من الصدمات الكهربائية", "Surge protection"),
    impact=("مقاومة الصدمات الميكانيكية", "Impact resistance"),
    onvif=("التوافق مع الأنظمة", "ONVIF / RTSP"),
    hdd=("الأقراص", "HDD"), poe=("PoE", "PoE"),
    compat=("التوافق مع المسجلات", "Recorder compatibility"),
    warranty=("الضمان", "Warranty"), sw=("البرنامج", "Software"),
    lock=("واجهة القفل", "Lock interface"), cap=("السعة", "Capacity"),
    screen=("الشاشة", "Display"), funcs=("الوظائف", "Functions"),
    tx=("المعاملات المسجلة", "Logged transactions"),
)

# Warranty period is a commercial term only the supplier can state, so the site
# carries a labelled placeholder instead of an invented number.
WARRANTY_AR = "ضمان المورّد — المدة بتتأكد في عرض السعر"
WARRANTY_EN = "Supplier warranty — period confirmed in the quotation"

MODELS = []

def M(**kw):
    """quick = list of (ar, en) chips; specs = list of (label_key, value)."""
    quick = [dict(ar=a, en=e) for a, e in kw.pop("quick")]
    specs = [dict(label_ar=LB[k][0], label_en=LB[k][1], value=v) for k, v in kw.pop("specs")]
    have = {s["label_en"] for s in specs}

    def add(key, value):
        if LB[key][1] not in have:
            specs.append(dict(label_ar=LB[key][0], label_en=LB[key][1], value=value))
            have.add(LB[key][1])

    cat = kw.get("category")
    if cat == "ip-cameras":
        add("onvif", "ONVIF Profile S/G/T — RTSP — API/SDK")
        add("compat", "تعمل على أي NVR يدعم ONVIF/RTSP، أو تسجل على كارت ميموري")
    if cat == "hd-cameras":
        if "5MP" in kw.get("name_en", ""):
            add("compat", "تسجيل 5 ميجا على القناة الأنالوج يحتاج مسجل يدعم 5MP مثل XVR301-16G3 (5MP Lite@6fps) — مسجلات XVR301-04F/08F تسجل حتى 1080P Lite فقط")
        else:
            add("compat", "تعمل على كل مسجلات DVR الهجينة (XVR) التي تسجل 1080P — مثل XVR301-04F و XVR301-08F")
    if kw.pop("warranty", True):
        specs.append(dict(label_ar=LB["warranty"][0], label_en=LB["warranty"][1], value=WARRANTY_AR))
    kw.setdefault("visible", True)
    MODELS.append(dict(quick=quick, specs=specs, **kw))

# ============================ UNIVIEW — IP cameras ========================
M(brand="uniview", category="ip-cameras", model="IPC2315LE-ADF40KM-WP",
  name_ar="كاميرا IP بوليت 5 ميجا — ColorHunter", name_en="5MP ColorHunter Fixed Bullet IP Camera",
  image="ipc2315le.webp", sort=10,
  quick=[("5 ميجا", "5MP"), ("4.0 مم F1.0", "4.0mm F1.0"), ("ضوء أبيض 30 م", "White 30m"), ("PoE", "PoE")],
  specs=[("type", "كاميرا IP بوليت ثابتة (Fixed Bullet)"),
         ("maxres", "5 ميجابكسل (2880×1620) حتى 25 إطار/ث"),
         ("sensor", "1/1.8 بوصة CMOS تقدمي"),
         ("lens", "4.0 مم — فتحة F1.0 — ضبط ثابت"),
         ("aov", "89.4° أفقي / 48.2° رأسي / 94.7° قطري"),
         ("night", "ضوء أبيض دافئ حتى 30 متر"),
         ("comp", "Ultra 265 / H.265 / H.264 / MJPEG"),
         ("audio", "ميكروفون مدمج"),
         ("storage", "كارت ميموري حتى 256 جيجا"),
         ("power", "DC 12V أو PoE (802.3af) — أقصى استهلاك 2.8 وات"),
         ("prot", "IP67 (IEC 60529)"), ("surge", "4KV"),
         ("dim", "206 × 73 × 73 مم"), ("weight", "0.48 كجم"),
         ("env", "-30° إلى 60° مئوية — رطوبة حتى 95%")])

M(brand="uniview", category="ip-cameras", model="IPC2125LB-AF40K-A2",
  name_ar="كاميرا IP بوليت 5 ميجا — IR", name_en="5MP Fixed IR Bullet Network Camera",
  image="ipc2125lb.webp", sort=20,
  quick=[("5 ميجا", "5MP"), ("4.0 مم F2.0", "4.0mm F2.0"), ("IR 30 م", "IR 30m"), ("IP67", "IP67")],
  specs=[("type", "كاميرا IP بوليت ثابتة (Fixed Bullet)"),
         ("maxres", "5 ميجابكسل (2592×1944) حتى 20 إطار/ث"),
         ("sensor", "1/3.0 بوصة CMOS"),
         ("lens", "4.0 مم — فتحة F2.0 — ضبط ثابت"),
         ("aov", "73.4° أفقي / 40.4° رأسي / 79.5° قطري"),
         ("night", "أشعة تحت حمراء حتى 30 متر (850 نانومتر)"),
         ("comp", "Ultra 265 / H.265 / H.264"),
         ("audio", "ميكروفون مدمج"),
         ("smart", "كشف جسم الإنسان 2.0"),
         ("power", "DC 12V أو PoE (802.3af) — أقصى استهلاك 3.9 وات"),
         ("prot", "IP67 (IEC 60529)"), ("surge", "4KV"),
         ("dim", "157.5 × 62.5 × 62.7 مم"), ("weight", "0.19 كجم"),
         ("env", "-30° إلى 60° مئوية — رطوبة حتى 95%")])

M(brand="uniview", category="ip-cameras", model="IPC2125LB-AF40K-DL",
  name_ar="كاميرا IP بوليت 5 ميجا — إضاءة مزدوجة", name_en="5MP Fixed Dual-light Bullet Network Camera",
  image="ipc2125lb-af40k-dl.webp", sort=30,
  quick=[("5 ميجا", "5MP"), ("4.0 مم", "4.0mm"), ("IR + إضاءة دافئة 30 م", "IR + warm 30m"), ("IP67", "IP67")],
  specs=[("type", "كاميرا IP بوليت ثابتة بإضاءة مزدوجة (IR + ضوء دافئ)"),
         ("maxres", "5 ميجابكسل (2880×1620)"),
         ("sensor", "1/3.0 بوصة CMOS"),
         ("lens", "4.0 مم — ضبط ثابت"),
         ("night", "أشعة تحت حمراء حتى 30 متر + ضوء دافئ حتى 30 متر"),
         ("audio", "ميكروفون مدمج"),
         ("power", "أقصى استهلاك 2.8 وات"),
         ("prot", "IP67 (IEC 60529)"),
         ("dim", "161.4 × 66.1 × 66.3 مم"), ("weight", "0.24 كجم")])

# ============================ UNIVIEW — HD analog =======================
M(brand="uniview", category="hd-cameras", model="UAC-T115-F28",
  name_ar="كاميرا HD توريت 5 ميجا (أنالوج)", name_en="5MP Fixed IR Turret Analog Camera",
  image="uac-t115-f28.webp", sort=40,
  quick=[("5 ميجا", "5MP"), ("TVI/AHD/CVI/CVBS", "TVI/AHD/CVI/CVBS"), ("IR 20 م", "IR 20m"), ("IP67", "IP67")],
  specs=[("type", "كاميرا توريت أنالوج (Dolphin Series)"),
         ("res", "5 ميجابكسل (2880×1620) حتى 25 إطار/ث"),
         ("sensor", "1/2.7 بوصة CMOS"),
         ("lens", "2.8 مم — فتحة F2.0 — قاعدة M12"),
         ("aov", "102.2° أفقي / 53.9° رأسي / 124.8° قطري"),
         ("night", "أشعة تحت حمراء حتى 20 متر"),
         ("out", "BNC — يدعم TVI / AHD / CVI / CVBS"),
         ("osd", "11 لغة"),
         ("prot", "IP67"),
         ("power", "DC 12V — أقصى استهلاك 3.6 وات"),
         ("dim", "قطر 118 مم × 96 مم"), ("weight", "182 جرام"),
         ("mount", "سقف (افتراضي) — حامل حائط أو عمود اختياري")])

M(brand="uniview", category="hd-cameras", model="UAC-T112-F28-X",
  name_ar="كاميرا HD توريت 2 ميجا (أنالوج)", name_en="2MP Fixed IR Turret Analog Camera",
  image="uac-t112-f28-x.webp", sort=50,
  quick=[("2 ميجا", "2MP"), ("2.8 مم", "2.8mm"), ("IR 20 م", "IR 20m"), ("IP67", "IP67")],
  specs=[("type", "كاميرا توريت أنالوج ثابتة"),
         ("res", "2 ميجابكسل — 1080P (1920×1080) و720P (1280×720)"),
         ("sensor", "1/3 بوصة CMOS — 0.02 لوكس (F2.0) / 0 لوكس مع IR"),
         ("lens", "2.8 مم — قاعدة M12"),
         ("aov", "90.5° أفقي / 49.6° رأسي / 109.5° قطري"),
         ("night", "أشعة تحت حمراء حتى 20 متر — عمر الإضاءة 60,000 ساعة"),
         ("out", "BNC — يدعم TVI / AHD / CVI / CVBS"),
         ("comp", "WDR رقمي (DWDR) — تقليل تشويش 2D — Smart IR"),
         ("power", "DC 12V ±25% — أقصى استهلاك 2.88 وات"),
         ("prot", "IP67 (IEC 60529)"), ("surge", "4KV"),
         ("dim", "قطر 118 مم × 96 مم"), ("weight", "182 جرام"),
         ("env", "-30° إلى 60° مئوية — رطوبة حتى 95%")])

M(brand="uniview", category="hd-cameras", model="UAC-T112-AF28",
  name_ar="كاميرا HD توريت 2 ميجا — صوت (أنالوج)", name_en="2MP Fixed IR Turret Analog Camera with Audio",
  image="uac-t112-af28.webp", sort=60,
  quick=[("2 ميجا", "2MP"), ("2.8 مم", "2.8mm"), ("ميكروفون مدمج", "Built-in mic"), ("IP67", "IP67")],
  specs=[("type", "كاميرا توريت أنالوج ثابتة بميكروفون مدمج"),
         ("res", "2 ميجابكسل — 1080P (1920×1080) و720P (1280×720)"),
         ("sensor", "1/3 بوصة CMOS — 0.02 لوكس (F2.0) / 0 لوكس مع IR"),
         ("lens", "2.8 مم — قاعدة M12"),
         ("aov", "90.5° أفقي / 49.6° رأسي / 109.5° قطري"),
         ("night", "أشعة تحت حمراء حتى 20 متر"),
         ("audio", "ميكروفون مدمج — صوت على الكابل المحوري"),
         ("out", "BNC — يدعم TVI / AHD / CVI / CVBS"),
         ("power", "DC 12V ±25% — أقصى استهلاك 2.2 وات"),
         ("prot", "IP67"), ("dim", "قطر 118 مم × 96 مم"), ("weight", "182 جرام")])

M(brand="uniview", category="hd-cameras", model="UAC-B112-AF40",
  name_ar="كاميرا HD بوليت 2 ميجا — صوت (أنالوج)", name_en="2MP Fixed IR Bullet Analog Camera with Audio",
  image="uac-b112-af40.webp", sort=70,
  quick=[("2 ميجا", "2MP"), ("4.0 مم", "4.0mm"), ("ميكروفون مدمج", "Built-in mic"), ("IP67", "IP67")],
  specs=[("type", "كاميرا بوليت أنالوج ثابتة بميكروفون مدمج"),
         ("res", "2 ميجابكسل — 1080P (1920×1080) و720P (1280×720)"),
         ("sensor", "1/3 بوصة CMOS — 0.02 لوكس (F2.0) / 0 لوكس مع IR"),
         ("lens", "4.0 مم — قاعدة M12"),
         ("aov", "80.2° أفقي / 40.7° رأسي / 90.5° قطري"),
         ("night", "أشعة تحت حمراء حتى 20 متر"),
         ("audio", "ميكروفون مدمج — صوت على الكابل المحوري"),
         ("out", "BNC — يدعم TVI / AHD / CVI / CVBS"),
         ("power", "DC 12V ±25% — أقصى استهلاك 2.2 وات"),
         ("prot", "IP67"), ("dim", "142 × 63 × 65 مم"), ("weight", "135 جرام")])

M(brand="uniview", category="hd-cameras", model="UAC-B112-F40-X",
  name_ar="كاميرا HD بوليت 2 ميجا (أنالوج)", name_en="2MP Fixed IR Bullet Analog Camera",
  image="uac-b112-f40-x.webp", sort=80,
  quick=[("2 ميجا", "2MP"), ("4.0 مم", "4.0mm"), ("IR 20 م", "IR 20m"), ("IP67", "IP67")],
  specs=[("type", "كاميرا بوليت أنالوج ثابتة"),
         ("res", "2 ميجابكسل — 1080P (1920×1080) و720P (1280×720)"),
         ("sensor", "1/3 بوصة CMOS — 0.02 لوكس (F2.0) / 0 لوكس مع IR"),
         ("lens", "4.0 مم — قاعدة M12"),
         ("aov", "80.2° أفقي / 40.7° رأسي / 90.5° قطري"),
         ("night", "أشعة تحت حمراء حتى 20 متر"),
         ("out", "BNC — يدعم TVI / AHD / CVI / CVBS"),
         ("power", "DC 12V ±25% — أقصى استهلاك 2.88 وات"),
         ("prot", "IP67"), ("dim", "142 × 63 × 65 مم"), ("weight", "135 جرام")])

M(brand="uniview", category="hd-cameras", model="UAC-B112-F40-W-X",
  name_ar="كاميرا HD بوليت 2 ميجا — إضاءة بيضاء (أنالوج)", name_en="2MP Fixed White-light Bullet Analog Camera",
  image="uac-b112-f40-w-x.webp", sort=90,
  quick=[("2 ميجا", "2MP"), ("4.0 مم", "4.0mm"), ("إضاءة بيضاء 20 م", "White 20m"), ("ألوان 24/7", "24/7 color")],
  specs=[("type", "كاميرا بوليت أنالوج بإضاءة بيضاء — صور ملونة ليلاً"),
         ("res", "2 ميجابكسل — 1080P (1920×1080) و720P (1280×720)"),
         ("sensor", "1/3 بوصة CMOS — 0.01 لوكس (F1.6, AGC ON) / 0 لوكس مع الإضاءة البيضاء"),
         ("lens", "4.0 مم — قاعدة M12"),
         ("aov", "82.5° أفقي / 42.1° رأسي / 98.6° قطري"),
         ("night", "إضاءة بيضاء حتى 20 متر — صور ملونة 24/7"),
         ("out", "BNC — يدعم TVI / AHD / CVI / CVBS"),
         ("power", "DC 12V ±25% — أقصى استهلاك 2.4 وات"),
         ("prot", "IP67"), ("dim", "142 × 63 × 65 مم"), ("weight", "145 جرام")])

M(brand="uniview", category="hd-cameras", model="UAC-B115-F40",
  name_ar="كاميرا HD بوليت 5 ميجا (أنالوج)", name_en="5MP Fixed IR Bullet Analog Camera",
  image="uac-b115-f40.webp", sort=100,
  quick=[("5 ميجا", "5MP"), ("4.0 مم", "4.0mm"), ("IR 20 م", "IR 20m"), ("IP67", "IP67")],
  specs=[("type", "كاميرا بوليت أنالوج ثابتة"),
         ("res", "5 ميجابكسل — 2880×1620 حتى 25 إطار/ث، و4MP و1080P"),
         ("sensor", "1/2.7 بوصة CMOS — 0.02 لوكس (F2.0) / 0 لوكس مع IR"),
         ("lens", "4.0 مم — قاعدة M12"),
         ("aov", "82.9° أفقي / 46.1° رأسي / 100.0° قطري"),
         ("night", "أشعة تحت حمراء حتى 20 متر"),
         ("out", "BNC — يدعم TVI / AHD / CVI / CVBS"),
         ("power", "DC 12V ±25% — أقصى استهلاك 3.6 وات"),
         ("prot", "IP67"), ("dim", "142 × 63 × 65 مم"), ("weight", "135 جرام")])

M(brand="uniview", category="hd-cameras", model="UAC-B115-F40-W",
  name_ar="كاميرا HD بوليت 5 ميجا — إضاءة بيضاء (أنالوج)", name_en="5MP Fixed White-light Bullet Analog Camera",
  image="uac-b115-f40-w.webp", sort=110,
  quick=[("5 ميجا", "5MP"), ("4.0 مم", "4.0mm"), ("إضاءة بيضاء 20 م", "White 20m"), ("ألوان 24/7", "24/7 color")],
  specs=[("type", "كاميرا بوليت أنالوج بإضاءة بيضاء — صور ملونة ليلاً"),
         ("res", "5 ميجابكسل — 2880×1620، و4MP و1080P"),
         ("sensor", "1/2.7 بوصة CMOS — 0.01 لوكس (F1.6, AGC ON) / 0 لوكس مع الإضاءة البيضاء"),
         ("lens", "4.0 مم — قاعدة M12"),
         ("aov", "90.0° أفقي / 48.0° رأسي / 109.1° قطري"),
         ("night", "إضاءة بيضاء حتى 20 متر — صور ملونة 24/7"),
         ("out", "BNC — يدعم TVI / AHD / CVI / CVBS"),
         ("power", "DC 12V ±25% — أقصى استهلاك 2.4 وات"),
         ("prot", "IP67"), ("dim", "142 × 63 × 65 مم"), ("weight", "145 جرام")])

M(brand="uniview", category="hd-cameras", model="UAC-T115-F28-W-X",
  name_ar="كاميرا HD توريت 5 ميجا — إضاءة بيضاء (أنالوج)", name_en="5MP Fixed White-light Turret Analog Camera",
  image="uac-t115-f28-w-x.webp", sort=120,
  quick=[("5 ميجا", "5MP"), ("2.8 مم", "2.8mm"), ("إضاءة بيضاء 20 م", "White 20m"), ("ألوان 24/7", "24/7 color")],
  specs=[("type", "كاميرا توريت أنالوج بإضاءة بيضاء — صور ملونة ليلاً"),
         ("res", "5 ميجابكسل — 2880×1620، و4MP و1080P"),
         ("sensor", "1/2.7 بوصة CMOS — 0.01 لوكس (F1.6, AGC ON) / 0 لوكس مع الإضاءة البيضاء"),
         ("lens", "2.8 مم — قاعدة M12"),
         ("aov", "110.0° أفقي / 57.0° رأسي / 130.0° قطري"),
         ("night", "إضاءة بيضاء حتى 20 متر — صور ملونة 24/7"),
         ("out", "BNC — يدعم TVI / AHD / CVI / CVBS"),
         ("power", "DC 12V ±25% — أقصى استهلاك 2.4 وات"),
         ("prot", "IP67"), ("dim", "قطر 118 مم × 96 مم"), ("weight", "205 جرام")])

# ============================ UNIVIEW — NVR =============================
M(brand="uniview", category="nvr", model="NVR304-32B-IQ",
  name_ar="مسجل NVR 32 قناة", name_en="32-Channel Network Video Recorder",
  image="nvr304.webp", sort=130,
  quick=[("32 قناة", "32 channels"), ("160 ميجابت", "160Mbps"), ("4 أقراص", "4 HDDs"), ("HDMI 4K", "HDMI 4K")],
  specs=[("type", "مسجل شبكي NVR — سلسلة NVR304-B-IQ"),
         ("ch", "32 قناة IP"),
         ("bw", "دخول 160 ميجابت/ث — خروج 128 ميجابت/ث"),
         ("rec", "تسجيل حتى 12 ميجابكسل"),
         ("comp", "Ultra 265 / H.265 / H.264"),
         ("hdd", "4 أقراص SATA — حتى 10 تيرابايت لكل قرص (40 تيرابايت إجمالي)"),
         ("poe", "لا يوجد PoE — الكاميرات تُغذى من سويتش PoE"),
         ("onvif", "ONVIF + RTSP"),
         ("vout", "HDMI حتى 4K + VGA — عرض 1/4/6/8/9/16/25/32"),
         ("net", "2 × RJ45 جيجابت"),
         ("smart", "كشف وجه ومركبات — SIP — UMD — عدّ أشخاص — ANR"),
         ("power", "DC 12V/5A — أقصى استهلاك 12 وات"),
         ("dim", "440 × 350 × 48 مم"), ("weight", "3.4 كجم")])

M(brand="uniview", category="nvr", model="NVR301-16S3",
  name_ar="مسجل NVR 16 قناة", name_en="16-Channel 1-SATA Network Video Recorder",
  image="nvr301-16s3.webp", sort=140,
  quick=[("16 قناة", "16 channels"), ("4K", "4K"), ("قرص واحد", "1 SATA"), ("64 ميجابت", "64Mbps")],
  specs=[("type", "مسجل شبكي NVR — سلسلة NVR301-S3"),
         ("ch", "16 قناة IP"),
         ("bw", "دخول 64 ميجابت/ث — خروج 48 ميجابت/ث"),
         ("rec", "4K / 5MP / 4MP / 3MP / 1080p / 960p / 720p / D1"),
         ("comp", "Ultra 265 / H.265 / H.264"),
         ("hdd", "قرص SATA واحد — حتى 8 تيرابايت (8 تيرابايت إجمالي)"),
         ("poe", "لا يوجد PoE — الكاميرات تُغذى بمحول منفصل أو من سويتش PoE"),
         ("onvif", "ONVIF Profile S/G/T + RTSP"),
         ("vout", "HDMI حتى 4K + VGA"),
         ("net", "RJ45 10/100 ميجابت"),
         ("usb", "2 × USB 2.0 (خلفي)"),
         ("power", "DC 12V — أقصى استهلاك 5 وات بدون قرص"),
         ("dim", "260 × 240 × 46 مم"), ("weight", "0.98 كجم بدون قرص"),
         ("env", "-10° إلى 55° مئوية — رطوبة حتى 90%")])

M(brand="uniview", category="nvr", model="NVR301-08S3",
  name_ar="مسجل NVR 8 قنوات", name_en="8-Channel 1-SATA Network Video Recorder",
  image="nvr301-08s3.webp", sort=150,
  quick=[("8 قنوات", "8 channels"), ("4K", "4K"), ("قرص واحد", "1 SATA"), ("64 ميجابت", "64Mbps")],
  specs=[("type", "مسجل شبكي NVR — سلسلة NVR301-S3"),
         ("ch", "8 قنوات IP"),
         ("bw", "دخول 64 ميجابت/ث — خروج 48 ميجابت/ث"),
         ("rec", "4K / 5MP / 4MP / 3MP / 1080p / 960p / 720p / D1"),
         ("comp", "Ultra 265 / H.265 / H.264"),
         ("hdd", "قرص SATA واحد — حتى 8 تيرابايت (8 تيرابايت إجمالي)"),
         ("poe", "لا يوجد PoE — الكاميرات تُغذى بمحول منفصل أو من سويتش PoE"),
         ("onvif", "ONVIF Profile S/G/T + RTSP"),
         ("vout", "HDMI حتى 4K + VGA"),
         ("net", "RJ45 10/100 ميجابت"),
         ("usb", "2 × USB 2.0 (خلفي)"),
         ("power", "DC 12V — أقصى استهلاك 5 وات بدون قرص"),
         ("dim", "260 × 240 × 46 مم"), ("weight", "0.98 كجم بدون قرص"),
         ("env", "-10° إلى 55° مئوية — رطوبة حتى 90%")])

# ============================ UNIVIEW — XVR =============================
M(brand="uniview", category="xvr", model="XVR301-04F",
  name_ar="مسجل XVR هجين 4 قنوات", name_en="4-Channel Hybrid DVR",
  image="xvr301-04f.webp", sort=160,
  quick=[("4 قنوات", "4 channels"), ("هجين", "Hybrid"), ("1080P Lite", "1080P Lite"), ("قرص واحد", "1 SATA")],
  specs=[("type", "مسجل هجين XVR — سلسلة XVR301-F"),
         ("ch", "4 قنوات أنالوج BNC + 2 قنوات IP (حتى 6 قنوات IP)"),
         ("rec", "تسجيل حتى 1080P Lite@25fps — لا يسجل 5 ميجا"),
         ("analog_in", "TVI / AHD / CVI / CVBS — دخل أنالوج حتى 1080P@25fps"),
         ("vout", "HDMI + VGA حتى 1920×1080 (خرج)"),
         ("hdd", "قرص SATA واحد — حتى 6 تيرابايت"),
         ("poe", "لا يوجد PoE — كل كاميرا تُغذى بمحول 12V منفصل"),
         ("onvif", "ONVIF + RTSP — دخل IP حتى 2 قناة"),
         ("power", "DC 12V/1.5A")])

M(brand="uniview", category="xvr", model="XVR301-08F",
  name_ar="مسجل XVR هجين 8 قنوات", name_en="8-Channel Hybrid DVR",
  image="xvr301-08f.webp", sort=170,
  quick=[("8 قنوات", "8 channels"), ("هجين", "Hybrid"), ("1080P Lite", "1080P Lite"), ("قرص واحد", "1 SATA")],
  specs=[("type", "مسجل هجين XVR — سلسلة XVR301-F"),
         ("ch", "8 قنوات أنالوج BNC + 2 قنوات IP (حتى 10 قنوات IP)"),
         ("rec", "تسجيل حتى 1080P Lite@15fps — لا يسجل 5 ميجا"),
         ("analog_in", "TVI / AHD / CVI / CVBS — دخل أنالوج حتى 1080P@15fps"),
         ("vout", "HDMI + VGA حتى 1920×1080 (خرج)"),
         ("hdd", "قرص SATA واحد — حتى 6 تيرابايت"),
         ("poe", "لا يوجد PoE — كل كاميرا تُغذى بمحول 12V منفصل"),
         ("onvif", "ONVIF + RTSP — دخل IP حتى 2 قناة"),
         ("power", "DC 12V/1.5A")])

M(brand="uniview", category="xvr", model="XVR301-16G3",
  name_ar="مسجل XVR هجين 16 قناة 5 ميجا", name_en="16-Channel 5MP Hybrid DVR",
  image="xvr301-16g3.webp", sort=180,
  quick=[("16 قناة", "16 channels"), ("5 ميجا", "5MP"), ("هجين", "Hybrid"), ("8 تيرابايت", "8TB")],
  specs=[("type", "مسجل هجين XVR — سلسلة XVR301-G3"),
         ("ch", "16 قناة أنالوج BNC + 8 قنوات IP (حتى 16 بعد تحويل الكاميرات الأنالوج)"),
         ("rec", "5MP Lite@6fps / 4MP Lite / 1080P Lite / 720P / D1 — تسجيل 5 ميجا لايت وليس 5 ميجا كامل"),
         ("analog_in", "TVI / AHD / CVI حتى 5MP@12fps + CVBS"),
         ("vout", "HDMI + VGA حتى 1920×1080 (خرج)"),
         ("hdd", "قرص SATA واحد — حتى 8 تيرابايت"),
         ("poe", "لا يوجد PoE — كل كاميرا تُغذى بمحول 12V منفصل"),
         ("onvif", "ONVIF + RTSP — دخل IP 8 قنوات (حتى 16 بعد تحويل الأنالوج)"),
         ("power", "أقصى استهلاك 10 وات بدون قرص")])

M(brand="uniview", category="ip-cameras", model="IPC2122LB-AF40-ECO",
  name_ar="كاميرا IP بوليت 2 ميجا — Easy Series", name_en="2MP Mini Fixed IR Bullet Network Camera",
  image="ipc2122lb-af40-eco.webp", sort=35,
  quick=[("2 ميجا", "2MP"), ("4.0 مم", "4.0mm"), ("IR 30 م", "IR 30m"), ("PoE", "PoE")],
  specs=[("type", "كاميرا IP بوليت ثابتة — سلسلة Easy"),
         ("res", "2 ميجابكسل — 1080P (1920×1080) حتى 30 إطار/ث و720P"),
         ("sensor", "1/3.0 بوصة CMOS"),
         ("lens", "4.0 مم — ضبط ثابت"),
         ("night", "أشعة تحت حمراء حتى 30 متر"),
         ("comp", "Ultra 265 / H.265 / H.264"),
         ("audio", "ميكروفون مدمج"),
         ("smart", "كشف جسم الإنسان"),
         ("power", "PoE (IEEE 802.3af) — أقصى استهلاك 2.5 وات"),
         ("prot", "IP67 (IEC 60529)"),
         ("dim", "140 × 61 × 65 مم"), ("weight", "0.15 كجم"),
         ("env", "-30° إلى 60° مئوية — رطوبة حتى 95%")])

M(brand="uniview", category="ip-cameras", model="IPC2122LB-AF40-DL-ECO",
  name_ar="كاميرا IP بوليت 2 ميجا — إضاءة مزدوجة (ECO)", name_en="2MP Fixed Dual-light Bullet Network Camera",
  image="ipc2122lb-af40-dl-eco.webp", sort=36,
  quick=[("2 ميجا", "2MP"), ("4.0 مم", "4.0mm"), ("IR + دافئ 30 م", "IR + warm 30m"), ("PoE", "PoE")],
  specs=[("type", "كاميرا IP بوليت ثابتة بإضاءة مزدوجة — سلسلة Easy"),
         ("res", "2 ميجابكسل — 1080P (1920×1080) حتى 30 إطار/ث و720P"),
         ("sensor", "1/3.0 بوصة CMOS"),
         ("lens", "4.0 مم — ضبط ثابت"),
         ("night", "أشعة تحت حمراء حتى 30 متر + ضوء دافئ حتى 30 متر"),
         ("comp", "Ultra 265 / H.265 / H.264"),
         ("audio", "ميكروفون مدمج"),
         ("smart", "كشف جسم الإنسان"),
         ("power", "PoE (IEEE 802.3af) — أقصى استهلاك 3.5 وات"),
         ("prot", "IP67 (IEC 60529)"),
         ("dim", "140 × 61 × 65 مم"), ("weight", "0.15 كجم"),
         ("env", "-30° إلى 60° مئوية — رطوبة حتى 95%")])

M(brand="uniview", category="ip-cameras", model="IPC3615LB-AF28K-DL2",
  name_ar="كاميرا IP توريت 5 ميجا — إضاءة مزدوجة", name_en="5MP Fixed Dual-light Turret Network Camera",
  image="ipc3615lb-af28k-dl2.webp", sort=37,
  quick=[("5 ميجا", "5MP"), ("2.8 مم", "2.8mm"), ("IR + دافئ 30 م", "IR + warm 30m"), ("PoE", "PoE")],
  specs=[("type", "كاميرا IP توريت ثابتة (Eyeball) بإضاءة مزدوجة"),
         ("res", "5 ميجابكسل — 2880×1620 حتى 20 إطار/ث، و4MP و3MP و1080P"),
         ("sensor", "1/3.0 بوصة CMOS"),
         ("lens", "2.8 مم — ضبط ثابت"),
         ("night", "أشعة تحت حمراء حتى 30 متر + ضوء دافئ حتى 30 متر"),
         ("comp", "Ultra 265 / H.265 / H.264 / MJPEG"),
         ("audio", "ميكروفون مدمج"),
         ("storage", "كارت ميموري حتى 512 جيجا"),
         ("power", "PoE — أقصى استهلاك 3.5 وات"),
         ("prot", "IP67 (IEC 60529)"),
         ("dim", "قطر 126 مم × 93.6 مم"), ("weight", "0.29 كجم"),
         ("env", "-30° إلى 60° مئوية — رطوبة حتى 95%")])

M(brand="uniview", category="ip-cameras", model="IPC3625LE-ADF28K-WP",
  name_ar="كاميرا IP توريت 5 ميجا — ColorHunter", name_en="5MP ColorHunter Fixed Eyeball Network Camera",
  image="ipc3625le-adf28k-wp.webp", sort=38,
  quick=[("5 ميجا", "5MP"), ("2.8 مم F1.0", "2.8mm F1.0"), ("دافئ 30 م", "Warm 30m"), ("ألوان 24/7", "24/7 color")],
  specs=[("type", "كاميرا IP توريت ثابتة (Eyeball) — ColorHunter بـWise-ISP"),
         ("res", "5 ميجابكسل — 2880×1620 حتى 25 إطار/ث، و4MP و3MP و1080P"),
         ("sensor", "1/1.8 بوصة CMOS تقدمي — 0.0003 لوكس (F1.0)"),
         ("lens", "2.8 مم — فتحة F1.0"),
         ("night", "ضوء دافئ حتى 30 متر — صور ملونة 24/7"),
         ("comp", "Ultra 265 / H.265 / H.264 / MJPEG"),
         ("smart", "WDR حقيقي 120 dB — كشف جسم الإنسان"),
         ("storage", "كارت ميموري حتى 256 جيجا"),
         ("power", "PoE — أقصى استهلاك 3.5 وات"),
         ("prot", "IP67 (IEC 60529)"),
         ("dim", "قطر 118 مم × 106 مم"), ("weight", "0.48 كجم"),
         ("env", "-30° إلى 60° مئوية — رطوبة حتى 95%")])

# ============================ ZKTeco ====================================
# Label set for this brand: السعة / الشاشة / الوظائف / المعاملات — never the
# camera labels (channels, OSD, analytics). Numbers from each model's own PDF.
M(brand="zkteco", category="time-attendance", model="K50 PRO",
  name_ar="جهاز بصمة — حضور وانصراف K50 Pro", name_en="K50 Pro Fingerprint Time Attendance Terminal",
  image="zkteco-k50-pro.webp", sort=200,
  quick=[("بصمة", "Fingerprint"), ("3,000 مستخدم", "3,000 users"), ("TCP/IP", "TCP/IP"), ("بطارية داخلية", "Battery")],
  specs=[("type", "جهاز بصمة للحضور والانصراف مع أكسس كنترول بسيط"),
         ("cap", "3,000 بصمة — 3,000 كارت (أو 1,000 مع SSR)"),
         ("tx", "100,000 عملية مسجلة"),
         ("screen", "شاشة TFT 2.8 بوصة"),
         ("net", "TCP/IP — USB Host"),
         ("funcs", "جرس خارجي — إدخال T9 — كود مستخدم 9 أرقام — ADMS — تقرير SSR Excel مدمج (اختياري) — بطارية داخلية"),
         ("lock", "مخرج قفل كهربائي + زر خروج"),
         ("power", "DC 5V/0.8A")])

M(brand="zkteco", category="time-attendance", model="K60 Pro (WIFI)",
  name_ar="جهاز بصمة — حضور وانصراف K60 Pro واي فاي", name_en="K60 Pro Fingerprint Time Attendance Terminal (Wi-Fi)",
  image="zkteco-k60-pro.webp", sort=210,
  quick=[("بصمة", "Fingerprint"), ("3,000 مستخدم", "3,000 users"), ("واي فاي", "Wi-Fi"), ("TCP/IP", "TCP/IP")],
  specs=[("type", "جهاز بصمة للحضور والانصراف مع أكسس كنترول بسيط"),
         ("cap", "3,000 بصمة — 3,000 كارت (أو 1,000 مع SSR)"),
         ("tx", "200,000 عملية مسجلة"),
         ("screen", "شاشة TFT 2.8 بوصة"),
         ("net", "TCP/IP — USB Host — واي فاي"),
         ("funcs", "جرس خارجي — إدخال T9 — كود مستخدم 9 أرقام — ADMS — تقرير SSR Excel مدمج — بطارية داخلية"),
         ("lock", "مخرج قفل كهربائي + زر خروج"),
         ("power", "DC 12V/1.5A")])

M(brand="zkteco", category="time-attendance", model="K20 Pro ID",
  name_ar="جهاز بصمة — حضور وانصراف K20 Pro بقارئ ID", name_en="K20 Pro Fingerprint Time Attendance Terminal (ID)",
  image="zkteco-k20-pro.webp", sort=270,
  quick=[("بصمة", "Fingerprint"), ("3,000 مستخدم", "3,000 users"), ("TCP/IP", "TCP/IP"), ("كارت ID", "ID card")],
  specs=[("type", "جهاز بصمة للحضور والانصراف مع قارئ كارت"),
         ("cap", "3,000 بصمة — 3,000 كارت (أو 1,000 مع SSR)"),
         ("tx", "200,000 عملية مسجلة"),
         ("screen", "شاشة TFT 2.8 بوصة"),
         ("net", "TCP/IP — USB Host"),
         ("funcs", "تقرير SSR Excel مدمج (اختياري) — مفاتيح سريعة لاختيار IN/OUT — بطارية داخلية"),
         ("power", "DC 5V/800mA"),
         ("env", "0 إلى 45 درجة مئوية"),
         ("dim", "183.8 × 135 × 47.76 مم")])

M(brand="zkteco", category="time-attendance", model="LX15",
  name_ar="جهاز بصمة — حضور وانصراف LX15", name_en="LX15 Fingerprint Time Attendance Terminal",
  image="zkteco-lx15.webp", sort=280,
  quick=[("بصمة", "Fingerprint"), ("500 مستخدم", "500 users"), ("USB", "USB"), ("2.8 بوصة", "2.8\"")],
  specs=[("type", "جهاز بصمة اقتصادي للحضور والانصراف — USB فقط بدون شبكة"),
         ("cap", "500 مستخدم — 500 بصمة"),
         ("tx", "50,000 عملية مسجلة"),
         ("screen", "شاشة TFT 2.8 بوصة"),
         ("net", "USB Host / USB Client — لا يوجد منفذ شبكة"),
         ("funcs", "تقرير SSR محفوظ على الجهاز — تصدير Excel — جرس — إدخال T9"),
         ("power", "5V 800mA"),
         ("dim", "185 × 140 × 30 مم")])

M(brand="zkteco", category="time-attendance", model="LX17",
  name_ar="جهاز بصمة — حضور وانصراف LX17", name_en="LX17 Fingerprint Time Attendance Terminal",
  image="zkteco-lx17.webp", sort=290,
  quick=[("بصمة", "Fingerprint"), ("500 مستخدم", "500 users"), ("USB", "USB"), ("2.8 بوصة", "2.8\"")],
  specs=[("type", "جهاز بصمة اقتصادي للحضور والانصراف — USB فقط بدون شبكة"),
         ("cap", "500 مستخدم — 500 بصمة"),
         ("tx", "50,000 عملية مسجلة"),
         ("screen", "شاشة TFT 2.8 بوصة"),
         ("net", "USB Host / USB Client — لا يوجد منفذ شبكة"),
         ("funcs", "تقرير SSR محفوظ على الجهاز — تصدير Excel — جرس — إدخال T9"),
         ("power", "5V 800mA"),
         ("dim", "185 × 140 × 30 مم")])

M(brand="zkteco", category="time-attendance", model="LX90",
  name_ar="جهاز بصمة — حضور وانصراف LX90", name_en="LX90 Fingerprint Time Attendance Terminal",
  image="zkteco-lx90.webp", sort=300,
  quick=[("بصمة", "Fingerprint"), ("500 مستخدم", "500 users"), ("USB", "USB"), ("2.8 بوصة", "2.8\"")],
  specs=[("type", "جهاز بصمة اقتصادي للحضور والانصراف — USB فقط بدون شبكة"),
         ("cap", "500 مستخدم — 500 بصمة"),
         ("tx", "50,000 عملية مسجلة"),
         ("screen", "شاشة TFT 2.8 بوصة"),
         ("net", "USB Host / USB Client — لا يوجد منفذ شبكة"),
         ("funcs", "تقرير SSR محفوظ على الجهاز — تصدير Excel — جرس — إدخال T9"),
         ("power", "5V 800mA"),
         ("dim", "185 × 135 × 36 مم")])

M(brand="zkteco", category="access-control", model="MB2000",
  name_ar="جهاز بصمة ووجه — أكسس كنترول MB2000", name_en="MB2000 Multi-Biometric Access Control Terminal",
  image="zkteco-mb2000.webp", sort=220,
  quick=[("وجه + بصمة", "Face + fingerprint"), ("2,000 وجه", "2,000 faces"), ("3,000 بصمة", "3,000 prints"), ("كارت ID", "ID card")],
  specs=[("type", "جهاز بصمة ووجه للتحكم في الدخول والحضور"),
         ("cap", "2,000 وجه — 3,000 بصمة — 3,000 كارت ID"),
         ("tx", "100,000 عملية مسجلة"),
         ("screen", "شاشة TFT 2.8 بوصة"),
         ("net", "TCP/IP — USB"),
         ("funcs", "خوارزمية ZKFinger 10.0 / ZKFace 7.0 — قارئ BioID — منع تسجيل الوجه المكرر — كشف الوجه المزيف — تشغيل تلقائي عند كشف الوجه"),
         ("lock", "واجهة قفل: قفل كهربائي + حساس باب + زر خروج + إنذار"),
         ("sw", "ZKTime.web — إدارة الحضور والتقارير"),
         ("power", "DC 12V 1.5A")])

M(brand="zkteco", category="access-control", model="MB5000",
  name_ar="جهاز بصمة ووجه — أكسس كنترول MB5000", name_en="MB5000 Multi-Biometric Access Control Terminal",
  image="zkteco-mb5000.webp", sort=230,
  quick=[("وجه + بصمة", "Face + fingerprint"), ("1,500 وجه", "1,500 faces"), ("2,000 بصمة", "2,000 prints"), ("واي فاي اختياري", "Wi-Fi optional")],
  specs=[("type", "جهاز بصمة ووجه للتحكم في الدخول والحضور"),
         ("cap", "1,500 وجه — 2,000 بصمة — 2,000 كارت (ID أو Mifare)"),
         ("tx", "100,000 عملية مسجلة"),
         ("net", "TCP/IP — USB Host — واي فاي اختياري — GPRS/3G/4G اختياري"),
         ("funcs", "تحقق أقل من ثانية — طرق تحقق متعددة (وجه / بصمة / كارت / رقم سري) — جرس وطابعة خارجية (كابل اختياري)"),
         ("lock", "واجهة قفل: قفل كهربائي خارجي + زر خروج + إنذار"),
         ("power", "DC 12V 1.5A")])

M(brand="zkteco", category="access-control", model="MB1000",
  name_ar="جهاز بصمة ووجه — أكسس كنترول MB1000", name_en="MB1000 Multi-Biometric Access Control Terminal",
  image="zkteco-mb1000.webp", sort=250,
  quick=[("وجه + بصمة", "Face + fingerprint"), ("2,000 وجه", "2,000 faces"), ("3,000 بصمة", "3,000 prints"), ("RS232/485", "RS232/485")],
  specs=[("type", "جهاز بصمة ووجه للتحكم في الدخول والحضور — بمنفذ تسلسلي"),
         ("cap", "2,000 وجه — 3,000 بصمة — 3,000 كارت ID"),
         ("tx", "100,000 عملية مسجلة"),
         ("screen", "شاشة TFT 2.8 بوصة"),
         ("net", "RS232/485 — TCP/IP — USB Host"),
         ("funcs", "قارئ BioID — منع تسجيل الوجه المكرر — كشف الوجه المزيف — تشغيل تلقائي عند كشف الوجه"),
         ("lock", "واجهة قفل: قفل كهربائي + حساس باب + زر خروج + إنذار — خرج Wiegand"),
         ("sw", "ZKTime.Net 3.0 — إدارة الحضور والتقارير"),
         ("power", "DC 12V 3A")])

M(brand="zkteco", category="access-control", model="MB6000 ID",
  name_ar="جهاز بصمة ووجه — أكسس كنترول MB6000 بقارئ ID", name_en="MB6000 Multi-Biometric Access Control Terminal (ID)",
  image="zkteco-mb6000.webp", sort=240,
  quick=[("وجه + بصمة", "Face + fingerprint"), ("2,000 وجه", "2,000 faces"), ("قارئ ID مدمج", "Built-in ID reader"), ("Wiegand", "Wiegand")],
  specs=[("type", "جهاز بصمة ووجه للتحكم في الدخول والحضور — بقارئ كارت ID مدمج"),
         ("cap", "2,000 وجه — 3,000 بصمة — 3,000 كارت ID (قارئ 125 كيلوهرتز مدمج)"),
         ("tx", "100,000 عملية مسجلة"),
         ("screen", "شاشة TFT 2.8 بوصة"),
         ("net", "TCP/IP — USB Host"),
         ("funcs", "قارئ BioID — منع تسجيل الوجه المكرر — كشف الوجه المزيف — تشغيل تلقائي عند كشف الوجه"),
         ("lock", "واجهة قفل: قفل كهربائي + حساس باب + زر خروج + إنذار — خرج Wiegand"),
         ("sw", "ZKTime.Net 3.0 — إدارة الحضور والتقارير"),
         ("power", "DC 12V 3A")])

M(brand="zkteco", category="access-control", model="MB20-VL ID",
  name_ar="جهاز وجه وبصمة — أكسس كنترول MB20-VL بقارئ ID", name_en="MB20-VL Visible Light Face & Fingerprint Terminal (ID)",
  image="zkteco-mb20-vl.webp", sort=260,
  quick=[("وجه + بصمة", "Face + fingerprint"), ("تعرف 30-50 سم", "30-50cm"), ("TCP/IP", "TCP/IP"), ("واي فاي اختياري", "Wi-Fi optional")],
  specs=[("type", "جهاز تعرف متعدد البصمات بدون تلامس — تعرف وجه بالضوء المرئي"),
         ("cap", "100 وجه (اختياري 800) — 500 بصمة (اختياري 800) — 500 كارت (اختياري 800)"),
         ("screen", "شاشة TFT 2.8 بوصة"),
         ("funcs", "تعرف على مسافة 30-50 سم — تشغيل تلقائي عند كشف الوجه — طرق تحقق: وجه / بصمة / كارت / رقم سري"),
         ("net", "TCP/IP — USB Host — واي فاي (اختياري)"),
         ("lock", "واجهة قفل: قفل كهربائي خارجي + حساس باب + زر خروج"),
         ("iface", "قارئ كارت 125 كيلوهرتز ID (EM) أو 13.56 ميجاهرتز IC (اختياري)"),
         ("sw", "ZKBio Access IVS — حضور وتحكم دخول"),
         ("power", "5V 2A")])

def main():
    ids = set()
    for m in MODELS:
        key = (m["brand"], m["model"])
        assert key not in ids, f"duplicate {key}"
        ids.add(key)
    # CSV export: one flat row per model, both languages, for Drive/review.
    import csv
    cp = os.path.join(HERE, "catalogue.csv")
    with io.open(cp, "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, quoting=csv.QUOTE_ALL)
        w.writerow(["brand", "category", "model", "name_ar", "name_en", "quick_ar", "quick_en",
                    "specs", "image", "sort", "visible", "pair_with"])
        for m in sorted(MODELS, key=lambda x: (x["brand"], x["sort"], x["model"])):
            w.writerow([m["brand"], m["category"], m["model"], m["name_ar"], m["name_en"],
                        " | ".join(q["ar"] for q in m["quick"]),
                        " | ".join(q["en"] for q in m["quick"]),
                        " || ".join("%s|%s::%s" % (sp["label_ar"], sp["label_en"], sp["value"]) for sp in m["specs"]),
                        m["image"], m["sort"],
                        "true" if m.get("visible", True) else "false",
                        " | ".join(m.get("pair_with", []))])
    print("wrote", cp)
    # Page copy (brand/category descriptions) for the generator.
    mp = os.path.join(HERE, "meta.json")
    with io.open(mp, "w", encoding="utf-8") as f:
        json.dump(dict(brands=BRANDS, categories=CATS), f, ensure_ascii=False, indent=1)
    print("wrote", mp)
    out = dict(brands=BRANDS, categories=CATS, models=MODELS)
    p = os.path.join(HERE, "catalogue.json")
    with io.open(p, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    print(f"wrote {p}: {len(MODELS)} models, {len(CATS)} categories, {len(BRANDS)} brands")

if __name__ == "__main__":
    main()
