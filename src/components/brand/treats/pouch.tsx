import { LOTUS } from "../lotus-art";

/** The inside of an open pouch's mouth; draw what it holds in front. */
export function PouchMouth() {
  return (
    <path
      d="M134 286C150 270 250 270 266 286L244 322H156Z"
      className="fill-plum"
    />
  );
}

/** The gathered frill, the body with its folds, the bow and the lotus stamp. */
export function PouchFront() {
  return (
    <>
      {/* The gathered frill, the body and its folds. */}
      <path
        d="M128 284Q140 296 152 286Q164 300 176 290Q188 304 200 292Q212 304 224 290Q236 300 248 286Q260 296 272 284C266 306 256 320 246 332H154C144 320 134 306 128 284Z"
        className="fill-cream"
      />
      <path
        d="M154 330C116 352 88 392 88 428C88 452 104 462 128 462H272C296 462 312 452 312 428C312 392 284 352 246 330Z"
        className="fill-blush"
      />
      <path
        d="M166 340C148 360 132 380 124 404M184 342C176 356 170 366 166 378M234 340C252 360 268 380 276 404M216 342C224 356 230 366 234 378"
        className="fill-none stroke-gold"
        strokeWidth={1.5}
        strokeLinecap="round"
      />
      <path
        d="M158 318L152 298M180 320L177 304M200 320V306M220 320L223 304M242 318L248 298"
        className="fill-none stroke-gold"
        strokeWidth={1.5}
        strokeLinecap="round"
      />
      {/* Ribbon and bow. */}
      <path
        d="M196 334C184 356 178 366 170 384L184 378L190 390C196 372 200 354 202 336Z"
        className="fill-maroon"
      />
      <path
        d="M204 334C216 356 222 366 230 384L216 378L210 390C204 372 200 354 198 336Z"
        className="fill-maroon"
      />
      <rect
        x={149}
        y={322}
        width={102}
        height={14}
        rx={7}
        className="fill-maroon"
      />
      <path
        d="M200 329C182 306 150 306 152 326C154 346 184 348 200 329ZM200 329C218 306 250 306 248 326C246 346 216 348 200 329Z"
        className="fill-maroon stroke-blush"
        strokeWidth={1.5}
      />
      <circle
        cx={200}
        cy={329}
        r={9}
        className="fill-maroon stroke-blush"
        strokeWidth={1.5}
      />
      {/* The lotus, stamped on the cloth. */}
      <g
        transform="translate(165 402) scale(.35)"
        className="fill-gold stroke-blush"
        strokeWidth={8}
      >
        <path d={LOTUS.sidePetal} />
        <path d={LOTUS.sidePetal} transform={LOTUS.mirror} />
        <path d={LOTUS.innerPetal} />
        <path d={LOTUS.innerPetal} transform={LOTUS.mirror} />
        <path d={LOTUS.centrePetal} />
      </g>
    </>
  );
}
