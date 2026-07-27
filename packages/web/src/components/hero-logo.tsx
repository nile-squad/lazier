function HeroLogo() {
  return (
    <div className="relative group cursor-pointer">
      {/* Glow - fire-ish: bright core, vivid mid, transparent edge */}
      <div
        className="absolute -inset-6 rounded-full blur-3xl pointer-events-none transition-opacity duration-500 group-hover:opacity-100 opacity-70"
        style={{ background: 'radial-gradient(circle, rgba(216,180,254,0.55) 0%, rgba(139,92,246,0.35) 35%, transparent 65%)' }}
      />

      <div
        className="absolute -inset-12 rounded-full blur-3xl pointer-events-none transition-opacity duration-500 group-hover:opacity-90 opacity-50"
        style={{ background: 'radial-gradient(circle, rgba(167,139,250,0.4) 0%, rgba(139,92,246,0.2) 40%, transparent 70%)' }}
      />

      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 150 150"
        className="relative w-48 sm:w-60 lg:w-72 h-auto drop-shadow-2xl transition-transform duration-300 group-hover:-translate-y-2"
      >
        <style type="text/css">
          {`.cls-0 {fill:#4D269C;}
.cls-1 {fill:#FFFFFF;}
.eyebrow {
  transition: transform 300ms cubic-bezier(0.23, 1, 0.32, 1);
}
.group:hover .eyebrow-left {
  transform: translate(-1px, -2px);
}
.group:hover .eyebrow-right {
  transform: translate(1px, -2px);
}`}
        </style>

        {/* Head outline */}
        <path
          className="cls-0"
          d="m75 9c-11.2 0-20.7 2.3-30 6.9-6.9 3.5-12.5 7.7-17.4 12.8-5.8 6-10.3 12.8-13.8 20.6-3.2 7.6-4.8 15.5-5.7 24.1v2.1c0.1 14.7 4.3 27.6 12.7 39.5 5.6 7.2 12.2 12.9 20.2 17.2 9 5.2 18.9 8.5 31.4 8.7 11.6 0.4 21.5-1.6 30.5-5.5 22.3-9.5 39-30.5 39.2-59.5v-2.3c-0.3-10.1-2.9-20.3-7.8-29.3-3.8-6.9-8.6-12.9-14.2-17.8-6.4-5.8-13.6-10.1-21.4-13s-14.8-4.5-23.7-4.5z"
        />

        {/* Face mask */}
        <path
          d="m126 65.2c-2.9-8.8-6.6-14.9-12.8-21.3-9.5-9.2-19.3-11.2-29.3-5.8-2.2 1.1-4.9 3-6.7 4.4-1 0.9-2.7 0.9-3.7 0-2.6-2.1-8.5-6.4-15.5-7.1-8.6-0.7-15.2 3.3-21.1 9.2-4.8 5-9.3 11.7-12.3 20.7-3.1 4.6-4.2 10.6-4.1 16.2 0 20 11.4 34.2 25.2 41.2 7.9 4.1 16.3 6.9 30 6.9 7.4 0 15.7-0.7 23.5-3.6 13.5-4.8 28-16.3 30.5-36.9 0.4-6 1.4-16-3.7-23.9z"
          fill="#fff"
        />

        {/* Left eye patch */}
        <path
          className="cls-0"
          d="m64 61.9c-2.9-3.4-7.2-5.7-12.6-5.7-10.6 0-20.6 8.5-23.1 18-0.6 2.4-0.6 5.1-0.5 7.8 0.6 6.3 5.2 10.5 12.7 10.5s13-3 16.6-5.4c5.2-3.6 10.3-9.5 10.3-15.9-0.1-3.5-1.2-6.8-3.4-9.3z"
        />
        {/* Right eye patch */}
        <path
          className="cls-0"
          d="m98 56.2c-8.1 0.4-15.2 6.7-15.2 14.9 0.1 3.6 1.4 6.5 3.6 9.4 4.3 5.7 12.5 11.8 22.9 12 7.4 0.1 13.2-3.3 13.2-11.4 0.1-1.9-0.1-5.1-0.7-7.5-3.1-9.5-12.6-17.9-23.8-17.4z"
        />

        {/* Left eyebrow */}
        <path
          className="eyebrow eyebrow-left cls-1"
          d="m52.4 71.2c-4 0.2-7.2 3.8-6.5 6.2 0.6 1.5 2.6 1.3 3.1-0.2 1.2-3.1 5.7-3.5 7.2 0 0.5 1.7 3.7 1.3 2.9-1.5-0.8-2.2-3.1-4.7-6.7-4.5z"
        />
        {/* Right eyebrow */}
        <path
          className="eyebrow eyebrow-right cls-1"
          d="m97.6 71.1c-4 0.1-6.5 3.4-6.5 5.5 0.1 2.1 2.5 2.1 3 0.5 1.3-3.1 5.8-3.6 7.3 0 0.6 1.8 3.6 1.4 2.8-1.4-0.7-2.6-3.3-4.6-6.6-4.6z"
        />

        {/* Nose / mouth */}
        <path
          className="cls-0"
          d="m86.6 97.9c-3.6 2.2-8.7 1.3-9.7-1.7 3-1.8 6.5-5.3 6.5-7.7 0-2.1-1.8-3.9-4.5-4-2-0.1-4.3-0.3-7.8 0-2.7 0.2-4.4 1.9-4.3 4.2 0.2 2.9 4.9 6.5 6.6 7.4-0.8 2.9-6.5 4.3-9.4 1.8-1.6-1.2-3.9 0.5-2.5 2.5 2.6 3.1 8 4.2 14.7 4.2 7.2 0 11.7-1.4 12.9-3.7 1.3-1.9-0.7-4.2-2.5-3z"
        />
      </svg>
    </div>
  )
}

export default HeroLogo
