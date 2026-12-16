import './city.css'

const blocks: [number, number, number][] = [
  [-30, 433, 137], [98, 545, 94], [185, 494, 68], [247, 561, 102],
  [344, 603, 59], [396, 579, 91], [483, 627, 130], [603, 554, 72],
  [668, 606, 108], [767, 645, 151], [910, 600, 78], [982, 565, 99],
  [1076, 611, 82], [1154, 514, 66], [1216, 581, 123], [1332, 486, 106],
  [1434, 548, 92], [1518, 411, 100],
]

export default function City() {
  return (
    <div className="gc-city" aria-hidden="true">
      <svg viewBox="0 0 1600 900" preserveAspectRatio="none" focusable="false">
        <defs>
          <linearGradient id="gc-sky" x2="0" y2="1">
            <stop stopColor="#191442" />
            <stop offset=".26" stopColor="#533684" />
            <stop offset=".46" stopColor="#cb619c" />
            <stop offset=".61" stopColor="#ff997e" />
            <stop offset=".73" stopColor="#ffda92" />
          </linearGradient>
          <radialGradient id="gc-halo">
            <stop stopColor="#fff39c" stopOpacity=".88" />
            <stop offset="1" stopColor="#ff9149" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="gc-cloud" x2="0" y2="1">
            <stop stopColor="#ffaec9" stopOpacity=".06" />
            <stop offset="1" stopColor="#ffc0ac" stopOpacity=".53" />
          </linearGradient>
          <linearGradient id="gc-stone" x2=".18" y2="1">
            <stop stopColor="#ac76bf" />
            <stop offset=".38" stopColor="#614b9b" />
            <stop offset="1" stopColor="#252358" />
          </linearGradient>
          <pattern id="gc-stars" width="473" height="251" patternUnits="userSpaceOnUse" fill="#fff4e0">
            <path d="M80 109h2v2h-2z M317 27h2v2h-2z M405 163h2v2h-2z M200 197h2v2h-2z M128 237h1v1h-1z M284 126h1v1h-1z M438 72h1v1h-1z" />
            <circle cx="152" cy="46" r="1.7" />
            <path d="M236 86l1 6 5 1-5 1-1 6-1-6-5-1 5-1z" />
          </pattern>
          <path id="gc-wisp" fill="url(#gc-cloud)" d="M0 49q34-17 84-17 31-37 88-19 65-34 119 11 67-6 97 15l97 10-295 3zM82 61l174-5 81 5z" />
          <pattern id="gc-windows" width="52" height="66" patternUnits="userSpaceOnUse">
            <path fill="#302453" opacity=".55" d="M0 0h46v10H0zM0 22h46v10H0zM0 44h46v10H0z" />
            <path fill="#ffd59c" d="M0 0h7v10H0zM13 0h7v10h-7zM39 22h7v10h-7zM26 44h7v10h-7z" />
            <path fill="#ff91b4" d="M26 22h7v10h-7zM0 44h7v10H0z" />
          </pattern>
          <pattern id="gc-bands" width="61" height="28" patternUnits="userSpaceOnUse">
            <path fill="#13143a" d="M0 0h61v13H0z" />
            <path fill="#75e8f0" d="M2 3h7v7H2zM12 3h7v7h-7zM42 3h16v7H42z" />
            <path stroke="#9767b1" d="M0 15h61" />
          </pattern>
          <g id="gc-spire">
            <path fill="#362768" d="M55 0h4v91h-4zM44 62h26v27h14v22h15v35h15v400H0V146h15v-35h15V89h14z" />
            <path fill="url(#gc-stone)" d="M9 146h15v-35h15V89h36v22h15v35h15v390H9z" />
            <path fill="#ffad99" d="M70 89h6v22h14v35h15v390H88V151H78v-35h-8z" />
            <path stroke="#ffdf99" strokeWidth="3" d="M49 83v56m8-67v76m8-65v56M32 122v46m48-46v46" />
            <rect x="16" y="181" width="66" height="350" fill="url(#gc-windows)" />
            <path fill="#42346d" d="M41 166l13-14 13 14v362H41z" />
            <path stroke="#ff86b3" strokeWidth="3" d="M50 172v189m8-189v189" />
            <circle cx="57" r="9" fill="#ff6594" opacity=".3" />
            <circle cx="57" r="3" fill="#ffe6bb" />
          </g>
          <linearGradient id="gc-haze" x2="0" y2="1">
            <stop stopColor="#ffadb0" stopOpacity="0" />
            <stop offset=".62" stopColor="#ff9d9a" stopOpacity=".42" />
            <stop offset="1" stopColor="#804699" stopOpacity="0" />
          </linearGradient>
          <pattern id="gc-bridge" width="232" height="115" patternUnits="userSpaceOnUse">
            <path fill="#191735" d="M0 0h232v24q-94 4-100 71v20h-32V95Q94 28 0 24z" />
            <path fill="#473265" d="M0 4h232v6H0zM98 65h36v5H98zM100 72h7v43h-7z" />
            <path stroke="#ff967b" strokeWidth="3" strokeDasharray="6 23" d="M0 16h232" />
          </pattern>
        </defs>

        <rect width="1600" height="900" fill="url(#gc-sky)" />
        <rect width="1600" height="410" fill="url(#gc-stars)" opacity=".82" />
        <circle cx="400" cy="498" r="315" fill="url(#gc-halo)" />
        <circle cx="400" cy="498" r="68" fill="#fff5bc" />
        <path stroke="#ffb388" strokeWidth="5" d="M330 515h140m-137 14h134m-130 16h126" />
        <use href="#gc-wisp" transform="translate(-91 242)" />
        <use href="#gc-wisp" transform="translate(218 364) scale(.7)" />
        <use href="#gc-wisp" transform="translate(1660 194) scale(-1.3 1.3)" />
        <use href="#gc-wisp" transform="translate(1080 386) scale(.84)" />
        <path fill="#b16b99" opacity=".62" d="M0 567l115-52 82 34 61-16 149 77 176-58 113 56 198-76 138 43 171-82 93 47 157-84 147 61v248H0z" />
        {blocks.map(([x, y, width], i) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <path fill="#925994" d={`M10 0v-15h${width / 2}V0z`} />
            <rect width={width} height="365" fill={['#9b69b0', '#dc819f', '#8065ac'][i % 3]} />
            <rect width={width * .24} height="365" fill="#402d79" opacity=".49" />
            <rect x={width * .3} y="9" width={width * .63} height="330" fill="url(#gc-windows)" opacity=".73" />
            <path stroke="#ffc29c" strokeWidth="3" d={`M0 0h${width}`} />
          </g>
        ))}
        <rect y="390" width="1600" height="360" fill="url(#gc-haze)" />
        <use href="#gc-spire" x="83" y="210" />
        <use href="#gc-spire" transform="translate(1470 143) scale(-1.16 1.22)" />
        <use href="#gc-spire" transform="translate(1160 343) scale(.68 .83)" />

        <path fill="#413374" d="M0 475h81v151h119v-56h103v89h135v36h119v-14h133v43h274v-50h87v-22h147v-41h182v-80h135v-67h85v436H0z" />
        <path fill="url(#gc-bands)" d="M0 485h70v250H0zM216 587h77v160h-77zM1208 620h130v134h-130zM1520 476h80v255h-80z" />
        <path fill="url(#gc-stone)" d="M1390 522v-38a60 60 0 0 1 120 0v263h-120z" />
        <path stroke="#91f4ef" strokeWidth="5" fill="none" d="M1402 690V485a48 48 0 0 1 96 0v205m-83 0V485a35 35 0 0 1 70 0v205" />
        <path fill="#211e4c" d="M1429 727V495l21-24 21 24v232z" />
        <path stroke="#ffd18e" strokeWidth="8" strokeDasharray="5 9" d="M1450 500v189" />

        <g transform="translate(39 537) rotate(-5)">
          <path stroke="#2b214e" strokeWidth="7" d="M24 45v80m134-80v80M24 50l134 61M24 111l134-61" />
          <g className="gc-sign">
            <rect width="183" height="57" rx="13" fill="#231539" />
            <g className="gc-tubes">
              <rect x="4" y="4" width="175" height="49" rx="9" fill="none" stroke="#fff0fa" strokeWidth="3" />
              <text x="91" y="39" textAnchor="middle" className="gc-neon">GameCity</text>
            </g>
          </g>
        </g>
        <g transform="translate(1360 372) rotate(5)">
          <g className="gc-sign arcade">
            <rect width="183" height="57" rx="13" fill="#131735" />
            <g className="gc-tubes">
              <rect x="4" y="4" width="175" height="49" rx="9" fill="none" stroke="#deffff" strokeWidth="3" />
              <text x="91" y="39" textAnchor="middle" className="gc-neon">ARCADE</text>
            </g>
          </g>
        </g>
        <path fill="#25204f" d="M0 622h230v78h95v-21h82v55h112v-30h121v43h381v-56h132v35h144v-59h96v43h105v-80h102v270H0z" />
        <path fill="url(#gc-windows)" d="M0 637h213v226H0zM337 690h62v160h-62zM1030 703h110v158h-110zM1310 676h70v173h-70zM1510 640h90v200h-90z" />
        <path stroke="#ff86a7" strokeWidth="4" d="M0 624h230m-230 7h230m1067 38h96m105-37h102" />
        <rect y="805" width="1600" height="95" fill="url(#gc-bridge)" />
        <path fill="#191735" d="M0 784h1600v23H0z" />
        <path stroke="#b57abb" strokeWidth="4" d="M0 785h1600" />
        <path stroke="#725187" strokeWidth="10" strokeDasharray="3 18" d="M0 795h1600" />
        <path fill="#100f2a" d="M0 832h89v-19h23v19h61v29h121v-16h43v30h176v-25h72v24h176v-10h109v21h280v-27h97v18h85v-43h76v26h95v-46h97v87H0z" />
      </svg>
      <div className="gc-train">
        <img src="/express.webp" width="2000" height="444" alt="" />
        <i>✦</i><i>✦</i><i>✦</i>
      </div>
    </div>
  )
}
