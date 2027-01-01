import React from 'react'

const Label = ({label, className, htmlFor, title}) => {
    return (
        <label 
        htmlFor={htmlFor} 
        title={title}
        className={className}
        >
            {label} *
        </label>
    )
}

export default Label
