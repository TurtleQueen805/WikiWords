<!-- Turk the Turtle: bobs, nods and blinks. -->
<script lang="ts" module>
  import * as stylex from "@stylexjs/stylex";

  const bob = stylex.keyframes({ "50%": { transform: "translateY(-4px)" } });
  const nod = stylex.keyframes({ "50%": { transform: "rotate(-6deg)" } });
  const blink = stylex.keyframes({
    "0%, 46%, 50%, 100%": { transform: "scaleY(1)" },
    "48%": { transform: "scaleY(.1)" },
  });
  const s = stylex.create({
    svg: {
      display: "block",
      flex: "none",
      animationName: bob,
      animationDuration: "2.4s",
      animationTimingFunction: "ease-in-out",
      animationIterationCount: "infinite",
    },
    head: {
      transformOrigin: "1240px 1100px",
      animationName: nod,
      animationDuration: "2.4s",
      animationTimingFunction: "ease-in-out",
      animationIterationCount: "infinite",
    },
    eye: {
      transformOrigin: "1543px 688px",
      animationName: blink,
      animationDuration: "4s",
      animationIterationCount: "infinite",
    },
  });
</script>

<script lang="ts">
  import type { StyleXStyles } from "@stylexjs/stylex";

  let { xstyle, onclick }: { xstyle?: StyleXStyles; onclick?: () => void } = $props();
  // unique per instance, so two Turks on one page never share a clip path
  const uid = $props.id();
  const clip = `turk-shell-${uid}`;
</script>

<svg viewBox="140 470 1660 990" aria-hidden="true" {onclick} {...stylex.attrs(s.svg, xstyle)}>
  <defs>
    <clipPath id={clip}>
      <path
        d="M 290 1010 C 310 800, 500 575, 760 572 C 1000 570, 1190 690, 1250 840 L 1262 960 C 1100 1110, 800 1150, 560 1140 C 430 1130, 330 1080, 290 1010 Z"
      />
    </clipPath>
  </defs>
  <g stroke="#1d7a30" stroke-width="12" stroke-linejoin="round" stroke-linecap="round">
    <!-- far legs -->
    <path
      d="M 565 1100 C 550 1260, 545 1310, 552 1342 C 565 1362, 640 1364, 682 1352 C 696 1330, 690 1260, 690 1120 Z"
      fill="#2fb84b"
    />
    <path d="M 632 1355 C 632 1322, 670 1322, 670 1355 Z" fill="#a6e69a" stroke-width="8" />
    <path
      d="M 1270 1130 C 1320 1200, 1360 1250, 1380 1290 C 1405 1310, 1410 1340, 1392 1348 C 1350 1354, 1290 1350, 1252 1344 L 1240 1170 Z"
      fill="#2fb84b"
    />
    <path
      d="M 1322 1348 C 1322 1315, 1356 1315, 1356 1348 Z M 1362 1346 C 1362 1316, 1394 1316, 1394 1346 Z"
      fill="#a6e69a"
      stroke-width="8"
    />
    <!-- tail -->
    <path d="M 350 1090 C 290 1085, 220 1085, 168 1112 C 200 1145, 280 1162, 350 1160 Z" fill="#3dd457" />
    <!-- body and belly -->
    <path d="M 320 1000 C 330 1200, 600 1285, 1000 1292 C 1240 1295, 1330 1210, 1280 940 Z" fill="#3dd457" />
    <path
      d="M 560 1190 C 720 1265, 1000 1288, 1210 1240 C 1280 1205, 1330 1160, 1340 1110 C 1200 1170, 900 1205, 560 1190 Z"
      fill="#a3e38d"
      stroke-width="10"
    />
    <path
      d="M 690 1222 C 705 1240, 708 1255, 705 1262 M 800 1226 C 812 1244, 815 1260, 812 1272 M 910 1226 C 920 1244, 922 1260, 920 1274 M 1015 1220 C 1025 1238, 1027 1252, 1025 1266"
      fill="none"
      stroke="#5aa957"
      stroke-width="8"
    />
    <!-- neck and head -->
    <g {...stylex.attrs(s.head)}>
      <path
        d="M 1170 1120 C 1220 1000, 1250 880, 1270 800 C 1285 740, 1292 700, 1302 660 C 1328 560, 1420 500, 1540 500 C 1680 500, 1775 590, 1772 712 C 1770 785, 1750 832, 1700 834 C 1620 838, 1520 852, 1470 892 C 1420 932, 1400 1000, 1370 1052 C 1340 1102, 1290 1132, 1230 1142 Z"
        fill="#3dd457"
      />
      <path
        d="M 1680 836 C 1620 838, 1520 852, 1470 892 C 1420 932, 1400 1000, 1370 1052 C 1340 1102, 1290 1132, 1240 1140 C 1310 1095, 1350 1035, 1385 965 C 1420 905, 1500 868, 1680 836 Z"
        fill="#2fb84b"
        stroke="none"
      />
      <path
        d="M 1170 1120 C 1220 1000, 1250 880, 1270 800 C 1285 740, 1292 700, 1302 660 C 1328 560, 1420 500, 1540 500 C 1680 500, 1775 590, 1772 712 C 1770 785, 1750 832, 1700 834 C 1620 838, 1520 852, 1470 892 C 1420 932, 1400 1000, 1370 1052 C 1340 1102, 1290 1132, 1230 1142 Z"
        fill="none"
      />
      <path d="M 1420 560 C 1460 528, 1520 518, 1580 524" fill="none" stroke="#7ae98a" stroke-width="14" />
      <path d="M 1495 606 Q 1520 582 1552 588" fill="none" stroke-width="9" />
      <g {...stylex.attrs(s.eye)}>
        <ellipse cx="1543" cy="688" rx="50" ry="58" fill="#ffffff" stroke-width="10" />
        <circle cx="1553" cy="698" r="40" fill="#1e7a34" stroke="none" />
        <circle cx="1546" cy="676" r="13" fill="#ffffff" stroke="none" />
      </g>
      <ellipse cx="1495" cy="768" rx="36" ry="20" fill="#f4a1a6" stroke="none" />
      <ellipse cx="1720" cy="718" rx="6" ry="10" transform="rotate(-30 1720 718)" fill="#1d7a30" stroke="none" />
      <path
        d="M 1552 782 C 1565 815, 1610 818, 1650 810 C 1680 806, 1705 800, 1722 790"
        fill="none"
        stroke-width="10"
      />
    </g>
    <!-- near legs -->
    <path
      d="M 352 1050 C 335 1150, 312 1300, 320 1382 C 332 1420, 400 1420, 470 1418 C 530 1416, 556 1400, 550 1370 C 545 1320, 540 1200, 570 1070 Z"
      fill="#3dd457"
    />
    <path
      d="M 428 1417 C 428 1378, 472 1378, 472 1417 Z M 484 1416 C 484 1380, 526 1380, 526 1416 Z"
      fill="#a6e69a"
      stroke-width="8"
    />
    <path
      d="M 1060 1040 C 1035 1160, 1030 1330, 1040 1400 C 1052 1432, 1150 1440, 1240 1432 C 1275 1425, 1276 1395, 1260 1370 C 1240 1300, 1235 1150, 1250 1000 Z"
      fill="#3dd457"
    />
    <path
      d="M 1160 1434 C 1160 1394, 1204 1394, 1204 1434 Z M 1214 1430 C 1214 1394, 1254 1394, 1254 1430 Z"
      fill="#a6e69a"
      stroke-width="8"
    />
    <path d="M 1180 1100 C 1205 1150, 1215 1220, 1212 1300" fill="none" stroke="#2fb84b" stroke-width="10" />
  </g>
  <!-- shell -->
  <g stroke="#2a7fb0" stroke-linejoin="round" stroke-linecap="round">
    <path
      d="M 290 1010 C 310 800, 500 575, 760 572 C 1000 570, 1190 690, 1250 840 L 1262 960 C 1100 1110, 800 1150, 560 1140 C 430 1130, 330 1080, 290 1010 Z"
      fill="#78cff6"
      stroke="none"
    />
    <g clip-path="url(#{clip})">
      <path
        d="M 330 840 C 420 640, 600 556, 760 552 C 920 550, 1040 606, 1110 690 C 920 620, 600 630, 330 840 Z"
        fill="#a8e2fb"
        stroke="none"
      />
      <path
        d="M 280 960 C 500 1060, 900 1060, 1250 860 L 1260 1100 L 280 1100 Z"
        fill="#5fb8e6"
        stroke="none"
        opacity="0.5"
      />
      <g fill="none" stroke-width="10">
        <path d="M 555 600 L 590 705 L 740 715 L 870 680 L 935 590" />
        <path d="M 590 705 L 505 860 L 610 945 L 740 880 L 740 715" />
        <path d="M 740 880 L 870 925 L 970 810 L 870 680" />
        <path d="M 970 810 L 1085 822 L 1150 900" />
        <path d="M 1085 822 L 1110 720 L 1170 690" />
        <path d="M 330 840 L 410 895 L 505 860" />
        <path d="M 410 895 L 380 1040" />
        <path d="M 610 945 L 600 1100" />
        <path d="M 870 925 L 905 1100" />
      </g>
    </g>
    <path d="M 290 1010 C 310 800, 500 575, 760 572 C 1000 570, 1190 690, 1250 840" fill="none" stroke-width="12" />
    <g transform="translate(487 990) rotate(-8)">
      <path
        d="M 0 45 C -20 30, -62 6, -62 -22 C -62 -48, -30 -58, -8 -38 L 0 -30 L 8 -38 C 30 -58, 62 -48, 62 -22 C 62 6, 20 30, 0 45 Z"
        fill="#ff148c"
        stroke="#c40e6c"
        stroke-width="8"
      />
    </g>
    <path
      d="M 290 990 C 245 1000, 230 1050, 262 1085 C 320 1150, 480 1200, 700 1208 C 950 1215, 1140 1150, 1230 1060 C 1300 990, 1320 900, 1290 845 C 1275 820, 1250 822, 1245 850 C 1225 960, 1100 1070, 900 1100 C 700 1125, 450 1100, 320 1010 C 310 1000, 300 990, 290 990 Z"
      fill="#6ac3f0"
      stroke-width="12"
    />
    <path d="M 285 1035 C 300 1065, 330 1085, 370 1100" fill="none" stroke="#b5e6fc" stroke-width="12" />
  </g>
</svg>
