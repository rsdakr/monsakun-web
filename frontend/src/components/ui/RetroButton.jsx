import React from 'react';
import { Loader2 } from 'lucide-react';

export default function RetroButton({
  children,
  variant = 'student',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  const variants = {
    student: 'bg-[#2B7A78] hover:bg-[#226462] text-white',
    teacher: 'bg-[#4F5D8A] hover:bg-[#3F4B73] text-white',
    gold: 'bg-[#D99B26] hover:bg-[#C48B1E] text-[#242B35]',
    white: 'bg-[#FFFFFF] hover:bg-[#F3F7FB] text-[#242B35]',
    success: 'bg-[#3D8B68] hover:bg-[#327557] text-white',
    danger: 'bg-[#C95353] hover:bg-[#B24444] text-white',
    slate: 'bg-[#36485C] hover:bg-[#435870] text-white',
    soft: 'bg-[#DCE5EE] hover:bg-[#CFDCE8] text-[#242B35]',
  };

  const sizes = {
    xs: 'px-2.5 py-1.5 text-xs rounded-[10px]',
    sm: 'px-3.5 py-2 text-sm rounded-[10px]',
    md: 'px-5 py-2.5 text-base rounded-[12px]',
    lg: 'px-8 py-3.5 text-lg rounded-[14px]',
    xl: 'px-10 py-4 text-xl rounded-[16px]',
  };

  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`retro-btn inline-flex items-center justify-center gap-2 font-display font-extrabold tracking-wide select-none ${
        variants[variant] || variants.student
      } ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
}
