const FormInput = ({
  id,
  name,
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  placeholder = '',
  error = '',
  required = false,
  disabled = false,
  autoComplete,
  helperText = '',
  rightSlot = null,
  ...rest
}) => {
  const inputId = id || name;

  return (
    <div className={`form-group ${error ? 'form-group--error' : ''}`}>
      {label && (
        <label htmlFor={inputId} className="form-label">
          {label}
          {required && <span className="required-mark" aria-hidden="true"> *</span>}
        </label>
      )}
      <div className="form-input-wrap">
        <input
          id={inputId}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          autoComplete={autoComplete}
          className={`form-control ${rightSlot ? 'form-control--with-right' : ''}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          {...rest}
        />
        {rightSlot && <div className="form-input-right">{rightSlot}</div>}
      </div>
      {error && (
        <span id={`${inputId}-error`} className="form-error" role="alert">
          {error}
        </span>
      )}
      {!error && helperText && <span className="form-helper">{helperText}</span>}
    </div>
  );
};

export default FormInput;
