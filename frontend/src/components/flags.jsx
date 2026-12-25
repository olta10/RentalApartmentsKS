const Flag = ({ viewBox = '0 0 30 20', children }) => (
  <svg className="flag" viewBox={viewBox} width="24" height="16" aria-hidden="true" focusable="false">{children}</svg>
);

const FLAGS = {
  sq: () => (
    <Flag>
      <rect width="30" height="20" fill="#e41e20" />
      <g fill="#111">
        <circle cx="12.4" cy="6.2" r="1.5" />
        <circle cx="17.6" cy="6.2" r="1.5" />
        <path d="M8.5 8.2 13 7.4l2 1.2 2-1.2 4.5.8-2.6 3.1.9 3.6-2.2-1.2L15 15.6l-2.6-2.1-2.2 1.2.9-3.6z" />
      </g>
    </Flag>
  ),
  en: () => (
    <Flag viewBox="0 0 60 40">
      <rect width="60" height="40" fill="#012169" />
      <path d="M0 0 60 40M60 0 0 40" stroke="#fff" strokeWidth="8" />
      <path d="M0 0 60 40M60 0 0 40" stroke="#c8102e" strokeWidth="3" />
      <path d="M30 0v40M0 20h60" stroke="#fff" strokeWidth="12" />
      <path d="M30 0v40M0 20h60" stroke="#c8102e" strokeWidth="7" />
    </Flag>
  ),
  de: () => (
    <Flag>
      <rect width="30" height="7" fill="#000" />
      <rect y="6.66" width="30" height="6.67" fill="#dd0000" />
      <rect y="13.33" width="30" height="6.67" fill="#ffce00" />
    </Flag>
  ),
  tr: () => (
    <Flag>
      <rect width="30" height="20" fill="#e30a17" />
      <circle cx="11" cy="10" r="5" fill="#fff" />
      <circle cx="12.3" cy="10" r="4" fill="#e30a17" />
      <path d="m17.5 10 3.2-1.1-2 2.7v-3.2l2 2.7z" fill="#fff" />
    </Flag>
  ),
  fr: () => (
    <Flag>
      <rect width="10" height="20" fill="#0055a4" />
      <rect x="10" width="10" height="20" fill="#fff" />
      <rect x="20" width="10" height="20" fill="#ef4135" />
    </Flag>
  ),
  it: () => (
    <Flag>
      <rect width="10" height="20" fill="#009246" />
      <rect x="10" width="10" height="20" fill="#fff" />
      <rect x="20" width="10" height="20" fill="#ce2b37" />
    </Flag>
  ),
};

export default function LanguageFlag({ code }) {
  const Render = FLAGS[code];
  return Render ? <Render /> : null;
}
