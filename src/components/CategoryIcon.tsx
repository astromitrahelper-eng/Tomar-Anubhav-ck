import {
  Cake,
  Flower2,
  Globe,
  Heart,
  HeartCrack,
  HeartHandshake,
  Leaf,
  Trophy,
  Users,
} from 'lucide-react';

interface CategoryIconProps {
  slug: string;
  className?: string;
}

export function CategoryIcon({ slug, className = 'w-5 h-5' }: CategoryIconProps) {
  switch (slug) {
    case 'love-shayari':
      return <Heart className={`${className} text-[#D83B73] dark:text-[#F47AA4]`} />;
    case 'sad-shayari':
      return <HeartCrack className={`${className} text-[#6B3FA0] dark:text-[#C8A2F4]`} />;
    case 'romantic-shayari':
      return <Flower2 className={`${className} text-[#E04F80] dark:text-[#F58BB0]`} />;
    case 'friendship-shayari':
      return <Users className={`${className} text-[#7A3EB1] dark:text-[#D1B0F7]`} />;
    case 'life-shayari':
      return <Leaf className={`${className} text-[#2E8B57] dark:text-[#6EE7A0]`} />;
    case 'motivational-quotes':
      return <Trophy className={`${className} text-[#C7851B] dark:text-[#F3BE5B]`} />;
    case 'birthday-wishes':
      return <Cake className={`${className} text-[#D94D8A] dark:text-[#F68BB9]`} />;
    case 'anniversary-wishes':
      return <HeartHandshake className={`${className} text-[#B83B6D] dark:text-[#F282B0]`} />;
    case 'assamese-shayari':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 4C10 7.5 9.2 10.5 12 14.5C14.8 10.5 14 7.5 12 4Z"
            className="fill-[#E87AA4]/35 stroke-[#C84B78] dark:stroke-[#F290B4]"
            strokeWidth="1.5"
          />
          <path
            d="M12 14.5C8.5 13 6 10.5 5 7.5C7.8 7.5 10.2 9.5 12 14.5Z"
            className="fill-[#B784E3]/30 stroke-[#7A3EB1] dark:stroke-[#D1B0F7]"
            strokeWidth="1.4"
          />
          <path
            d="M12 14.5C15.5 13 18 10.5 19 7.5C16.2 7.5 13.8 9.5 12 14.5Z"
            className="fill-[#B784E3]/30 stroke-[#7A3EB1] dark:stroke-[#D1B0F7]"
            strokeWidth="1.4"
          />
          <path
            d="M4.5 16.5C7.5 18 16.5 18 19.5 16.5"
            className="stroke-[#5B2A6E] dark:stroke-[#E5C9FA]"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'hindi-shayari':
      return (
        <span className="font-editorial text-lg font-bold leading-none text-[#5B2A6E] dark:text-[#E5C9FA]">
          अ
        </span>
      );
    case 'english-poetry':
      return <Globe className={`${className} text-[#4D3B8E] dark:text-[#B9A8F6]`} />;
    default:
      return <Heart className={`${className} text-[#5B2A6E] dark:text-[#F082A9]`} />;
  }
}
