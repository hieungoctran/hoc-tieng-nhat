// Back button fixed in the bottom-left corner, within thumb reach. The screen needs the `corner` class to leave room for it.
export default function BackCorner({ onClick, close }: { onClick: () => void; close?: boolean }) {
  return <button className="icon-btn back-corner" onClick={onClick} aria-label={close ? 'Thoát' : 'Quay lại'}>{close ? '✕' : '←'}</button>;
}
