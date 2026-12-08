import React from 'react';

export default function RetroCard({
  children,
  className = '',
  variant = 'default',
  as: Component = 'div',
  ...props
}) {
  const variants = {
    default: 'bg-[#FFFFFF] border-2 border-[#242B35] rounded-[14px] shadow-[3px_3px_0px_#242B35]',
    lg: 'bg-[#FFFFFF] border-[2.5px] border-[#242B35] rounded-[18px] shadow-[5px_5px_0px_#242B35]',
    board: 'bg-[#2B3A4A] border-2 border-[#242B35] rounded-[16px] shadow-[4px_4px_0px_#242B35] text-white',
    mint: 'bg-[#E3F3EC] border-2 border-[#242B35] rounded-[14px] shadow-[3px_3px_0px_#242B35]',
    rose: 'bg-[#FBE9E9] border-2 border-[#242B35] rounded-[14px] shadow-[3px_3px_0px_#242B35]',
    gold: 'bg-[#FFF8E7] border-2 border-[#242B35] rounded-[14px] shadow-[3px_3px_0px_#242B35]',
    sky: 'bg-[#E6EEF5] border-2 border-[#242B35] rounded-[14px] shadow-[3px_3px_0px_#242B35]',
  };

  return (
    <Component className={`${variants[variant] || variants.default} ${className}`} {...props}>
      {children}
    </Component>
  );
}
