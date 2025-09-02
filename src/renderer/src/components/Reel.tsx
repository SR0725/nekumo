import React from 'react'
import reelTexture from '../../../assets/reel.png'

type ReelProps = {
  className?: string
  innerClassName?: string
  style?: React.CSSProperties
  children?: React.ReactNode
  onClick?: () => void
}

export default function Reel(props: ReelProps): React.JSX.Element {
  const { className, innerClassName, style, children, onClick } = props
  return (
    <div
      className={`reel ${className ?? ''}`}
      style={{ backgroundImage: `url(${reelTexture})`, ...(style ?? {}) }}
      onClick={onClick}
    >
      <div className={`reel-inner ${innerClassName ?? ''}`}>{children}</div>
    </div>
  )
}
