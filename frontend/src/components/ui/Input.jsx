import React from 'react'

const Input = ({ type, placeholder, value, onChange, required, id, name, error, className, accept }) => {
  return (
    <div className='w-full'>
      <input
        accept={accept}
        className={className}
        id={id}
        type={type}
        placeholder={placeholder}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
      />
      {error && (
        <p className="text-red-500 text-xs mt-1">
          {error}
        </p>
      )}
    </div>
  )
}

export default Input
