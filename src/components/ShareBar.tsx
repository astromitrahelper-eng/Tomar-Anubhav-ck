import { useState } from 'react';
import {
  Check,
  Copy,
  Facebook,
  MessageCircle,
  Send,
  Share2,
  Twitter,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface ShareBarProps {
  title: string;
  content: string;
  authorName: string;
  shareUrl: string;
}

export function ShareBar({ title, content, authorName, shareUrl }: ShareBarProps) {
  const { showToast } = useApp();
  const [copied, setCopied] = useState(false);

  const formattedText = `${title}\n\n${content}\n\n— ${authorName} (Tomar Anubhav)`;
  const shareTextWithUrl = `${title}\n\n${content}\n\nRead more: ${shareUrl}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedText);
      setCopied(true);
      showToast('Shayari copied to clipboard.', 'success');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Unable to access clipboard.', 'error');
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: formattedText,
          url: shareUrl,
        });
      } catch {
        // User dismissed share sheet
      }
    } else {
      await handleCopy();
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareTextWithUrl)}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(
    shareUrl
  )}&text=${encodeURIComponent(formattedText)}`;
  const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `${title} — ${authorName}`
  )}&url=${encodeURIComponent(shareUrl)}`;

  const btnClass =
    'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E5DCEF] dark:border-[#34264A] bg-white dark:bg-[#1C1427] text-xs font-medium text-[#241731] dark:text-[#F7F1FA] hover:border-[#C84B78] dark:hover:border-[#F082A9] transition-colors whitespace-nowrap shrink-0';

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B2A6E] hover:bg-[#471F57] dark:bg-[#C84B78] dark:hover:bg-[#B23E68] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
      >
        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        <span>{copied ? 'Copied' : 'Copy Shayari'}</span>
      </button>

      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={btnClass}>
        <MessageCircle className="w-4 h-4 text-[#25D366]" />
        <span>WhatsApp</span>
      </a>

      <a href={facebookUrl} target="_blank" rel="noopener noreferrer" className={btnClass}>
        <Facebook className="w-4 h-4 text-[#1877F2]" />
        <span>Facebook</span>
      </a>

      <a href={telegramUrl} target="_blank" rel="noopener noreferrer" className={btnClass}>
        <Send className="w-4 h-4 text-[#229ED9]" />
        <span>Telegram</span>
      </a>

      <a href={xUrl} target="_blank" rel="noopener noreferrer" className={btnClass}>
        <Twitter className="w-4 h-4" />
        <span>X</span>
      </a>

      <button type="button" onClick={handleNativeShare} className={btnClass}>
        <Share2 className="w-4 h-4 text-[#C84B78] dark:text-[#F082A9]" />
        <span>Share</span>
      </button>
    </div>
  );
}
