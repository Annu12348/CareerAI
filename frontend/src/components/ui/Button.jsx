import React from 'react'
import { FaCheck } from "react-icons/fa6";

const Button = ({ className, text, submit, onClick, completed, stepNumber, active }) => {
  return (
    <button
      type={submit}
      className={className}
      onClick={onClick}
    >
      {stepNumber && (
        <span
          className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${active
            ? 'bg-blue-500 text-white'
            : 'bg-slate-100 text-slate-700'
            }`}
        >
          {completed ? <FaCheck /> : stepNumber}
        </span>
      )}
      <span className="whitespace-nowrap">
        {text}
      </span>
    </button>
  )
}

export default Button
