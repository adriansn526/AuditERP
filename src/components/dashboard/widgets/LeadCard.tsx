'use client';

import React from 'react';

import {
  EnvelopeIcon,
  PhoneIcon,
  BuildingOffice2Icon,
  GlobeAltIcon,
  UserGroupIcon,
  MagnifyingGlassIcon,
  MegaphoneIcon,
  CurrencyDollarIcon,
  ArrowRightCircleIcon,
  EllipsisHorizontalIcon,
  ClockIcon,
  CheckCircleIcon,
  ChatBubbleLeftRightIcon,
} from '@heroicons/react/24/outline';

interface LeadCardProps {
  id: number;
  name: string;
  company: string;
  email: string;
  phone: string;
  source: string;
  status: 'new' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost';
  value: string;
  lastContact: string;
  priority: 'high' | 'medium' | 'low';
  project: string;
  onStatusChange?: (newStatus: 'new' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost') => void;
  onContact?: () => void;
  onEdit?: () => void;
}

export default function LeadCard({ 
  id, name, company, email, phone, source, status, value, lastContact, priority, project, onStatusChange, onContact, onEdit 
}: LeadCardProps) {
  // Gestures & local UI state
  const [collapsed, setCollapsed] = React.useState(false);
  const [selected, setSelected] = React.useState(false);
  const [revealSide, setRevealSide] = React.useState<'none'|'left'|'right'>('none');
  const [baseHeight, setBaseHeight] = React.useState<number | null>(null);
  const cardRef = React.useRef<HTMLDivElement | null>(null);
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const touchStartX = React.useRef<number | null>(null);
  const touchDeltaX = React.useRef(0);
  const touchStartY = React.useRef<number | null>(null);
  const lastTapRef = React.useRef<number>(0);
  const longPressTimer = React.useRef<number | null>(null);

  // Persist swipe reveal per lead during session
  React.useEffect(() => {
    try {
      const saved = sessionStorage.getItem(`lead:${id}:reveal`);
      if (saved === 'left' || saved === 'right' || saved === 'none') {
        setRevealSide(saved);
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  React.useEffect(() => {
    try {
      sessionStorage.setItem(`lead:${id}:reveal`, revealSide);
    } catch {}
  }, [id, revealSide]);

  // Measure natural (closed) height; use it when rails are open to prevent jump
  React.useLayoutEffect(() => {
    if (!cardRef.current) return;
    if (revealSide === 'none') {
      const measured = cardRef.current.getBoundingClientRect().height;
      setBaseHeight(Math.ceil(measured));
    }
  }, [revealSide]);

  const stages = [
    { key: 'new', label: 'Nou' },
    { key: 'qualified', label: 'Calificat' },
    { key: 'proposal', label: 'Propunere' },
    { key: 'negotiation', label: 'Negociere' },
    { key: 'won', label: 'Câștigat' },
    { key: 'lost', label: 'Pierdut' },
  ] as const;

  const currentStageIndex = stages.findIndex(s => s.key === status);
  const nextStage = () => {
    const i = stages.findIndex(s => s.key === status);
    const next = Math.min(Math.max(i + 1, 0), stages.length - 1);
    if (onStatusChange && stages[next].key !== status) onStatusChange(stages[next].key);
  };

  // Freshness dot based on lastContact string
  const getFreshnessColor = () => {
    const s = (lastContact || '').toLowerCase();
    if (s.includes('min') || s.includes('or')) return 'bg-emerald-500'; // minutes / ore
    if (s.includes('zi')) return 'bg-amber-500'; // zile/zi
    return 'bg-gray-400';
  };

  // Touch handlers (simple swipe detection)
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    touchDeltaX.current = 0;
    // Long press → select
    if (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) {
      if (longPressTimer.current) window.clearTimeout(longPressTimer.current);
      longPressTimer.current = window.setTimeout(() => {
        setSelected(true);
      }, 500);
    }
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current == null) return;
    const dx = e.touches[0].clientX - touchStartX.current;
    const dy = e.touches[0].clientY - (touchStartY.current ?? e.touches[0].clientY);
    touchDeltaX.current = dx;
    // Cancel long-press if finger moves (scroll gesture)
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      if (longPressTimer.current) {
        window.clearTimeout(longPressTimer.current);
        longPressTimer.current = null;
      }
    }
  };
  const onTouchEnd = () => {
    if (longPressTimer.current) {
      window.clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    const dx = touchDeltaX.current;
    if (Math.abs(dx) > 48) {
      const side = dx < 0 ? 'left' : 'right';
      // If already open and swiping back toward center, close; otherwise set side
      if (revealSide === 'left' && dx > 48) {
        setRevealSide('none');
      } else if (revealSide === 'right' && dx < -48) {
        setRevealSide('none');
      } else {
        setRevealSide(side);
      }
    } else {
      // Do not auto-close when a rail is already open on small movements
      if (revealSide === 'none') setRevealSide('none');
    }
    touchStartX.current = null;
    touchStartY.current = null;
    touchDeltaX.current = 0;
  };

  // Double tap collapse/expand
  const onClickCard = () => {
    // If a rail is open, close it first
    if (revealSide !== 'none') {
      setRevealSide('none');
      return;
    }
    const now = Date.now();
    if (now - lastTapRef.current < 300) {
      setCollapsed(v => !v);
    }
    lastTapRef.current = now;
  };
  const getStatusColor = () => {
    switch (status) {
      case 'new':
        return 'bg-blue-100 text-blue-800';
      case 'qualified':
        return 'bg-indigo-100 text-indigo-800';
      case 'proposal':
        return 'bg-amber-100 text-amber-800';
      case 'negotiation':
        return 'bg-purple-100 text-purple-800';
      case 'won':
        return 'bg-emerald-100 text-emerald-800';
      case 'lost':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = () => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-amber-100 text-amber-800';
      case 'low':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'new':
        return 'Nou';
      case 'qualified':
        return 'Contactat';
      case 'proposal':
        return 'Propunere';
      case 'negotiation':
        return 'Negociere';
      case 'won':
        return 'Câștigat';
      case 'lost':
        return 'Pierdut';
      default:
        return status;
    }
  };

  const getSourceIcon = () => {
    switch (source.toLowerCase()) {
      case 'website':
        return <GlobeAltIcon className="h-4 w-4 text-blue-600" aria-hidden="true" />;
      case 'google ads':
        return <MagnifyingGlassIcon className="h-4 w-4 text-emerald-600" aria-hidden="true" />;
      case 'facebook':
        return <UserGroupIcon className="h-4 w-4 text-indigo-600" aria-hidden="true" />;
      case 'referral':
        return <UserGroupIcon className="h-4 w-4 text-purple-600" aria-hidden="true" />;
      case 'email':
        return <EnvelopeIcon className="h-4 w-4 text-gray-600" aria-hidden="true" />;
      default:
        return <MegaphoneIcon className="h-4 w-4 text-gray-500" aria-hidden="true" />;
    }
  };

  return (
    <div
      ref={cardRef}
      className={`relative bg-white rounded-xl overflow-hidden p-4 border border-gray-200 shadow-sm transition-all ${selected ? 'ring-2 ring-blue-400' : 'hover:shadow-md active:scale-[0.99]'}`}
      style={revealSide !== 'none' && baseHeight ? ({ height: baseHeight } as React.CSSProperties) : undefined}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onClick={onClickCard}
    >
      {/* Left swipe panel: communications */}
      {revealSide === 'left' && (
        <div className={`absolute top-1/2 -translate-y-1/2 left-0 z-20 w-36 flex flex-col items-end justify-center gap-3 pr-2 pl-3 py-4 pointer-events-none opacity-100 relative rounded-l-xl transform`}>
          <a href={phone ? `tel:${phone}` : undefined} className={`pointer-events-auto inline-flex items-center justify-center h-10 w-10 rounded-md ${phone ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`} aria-label="Sună">
            <PhoneIcon className="h-5 w-5" />
          </a>
          <a href={email ? `mailto:${email}` : undefined} className={`pointer-events-auto inline-flex items-center justify-center h-10 w-10 rounded-md ${email ? 'bg-gray-900 text-white' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`} aria-label="Email">
            <EnvelopeIcon className="h-5 w-5" />
          </a>
          <a href={phone ? `sms:${phone}` : undefined} className={`pointer-events-auto inline-flex items-center justify-center h-10 w-10 rounded-md ${phone ? 'bg-emerald-600 text-white' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`} aria-label="SMS">
            <ChatBubbleLeftRightIcon className="h-5 w-5" />
          </a>
        </div>
      )}
      {/* Right swipe panel: pipeline */}
      {revealSide === 'right' && (
        <div className={`absolute top-1/2 -translate-y-1/2 right-0 z-20 w-36 flex flex-col items-start justify-center gap-3 pl-2 pr-3 py-4 pointer-events-none opacity-100 relative rounded-r-xl transform`}>
          <button onClick={nextStage} className="pointer-events-auto inline-flex items-center justify-center h-10 w-10 rounded-md bg-emerald-600 text-white" aria-label="Avansează">
            <ArrowRightCircleIcon className="h-5 w-5" />
          </button>
          <button onClick={onContact} className="pointer-events-auto inline-flex items-center justify-center h-10 w-10 rounded-md bg-amber-500 text-white" aria-label="Programează">
            <ClockIcon className="h-5 w-5" />
          </button>
          <button onClick={() => onStatusChange && onStatusChange('lost')} className="pointer-events-auto inline-flex items-center justify-center h-10 w-10 rounded-md bg-red-600 text-white" aria-label="Marchează pierdut">
            <EllipsisHorizontalIcon className="h-5 w-5 rotate-90" />
          </button>
        </div>
      )}

      {/* Card content, translate with swipe */}
      <div ref={contentRef} className={`relative z-10 bg-white transition-transform duration-200 ${revealSide === 'left' ? '-translate-x-36' : revealSide === 'right' ? 'translate-x-36' : ''} lg:translate-x-0`}>
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center font-semibold">
              {name.charAt(0)}
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 leading-5">{name}</h4>
              <div className="flex items-center gap-1 text-sm text-gray-600">
                <BuildingOffice2Icon className="h-4 w-4 text-gray-400" aria-hidden="true" />
                <span className="truncate max-w-[200px]">{company}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor()}`}>{getStatusText()}</span>
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor()}`}>{priority === 'high' ? 'Urgent' : priority === 'medium' ? 'Mediu' : 'Scăzut'}</span>
          </div>
        </div>

        {/* Stage progress mini bar */}
        <div className="mb-3">
          <div className="grid grid-cols-6 h-1.5 overflow-hidden rounded bg-gray-100">
            {stages.map((s, i) => (
              <div key={s.key} className={`${i <= currentStageIndex ? 'bg-blue-500' : 'bg-gray-200'}`}></div>
            ))}
          </div>
        </div>

        {/* Inline pipeline to update status */}
        <div className={`mb-4 ${collapsed ? 'hidden' : ''}`}>
          <div className="flex flex-wrap gap-2">
            {([
              { key: 'new', label: 'Nou' },
              { key: 'qualified', label: 'Calificat' },
              { key: 'proposal', label: 'Propunere' },
              { key: 'negotiation', label: 'Negociere' },
              { key: 'won', label: 'Câștigat' },
              { key: 'lost', label: 'Pierdut' },
            ] as const).map((stage) => (
              <button
                key={stage.key}
                type="button"
                onClick={() => onStatusChange && onStatusChange(stage.key)}
                className={`text-xs px-2 py-1 rounded border transition-colors ${
                  status === stage.key
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
                }`}
                title={`Setează status: ${stage.label}`}
              >
                {stage.label}
              </button>
            ))}
          </div>
        </div>

        <div className={`mb-3 ${collapsed ? 'hidden' : ''}`}>
          <p className="text-sm font-medium text-gray-900 mb-1">{project}</p>
          <div className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
            <CurrencyDollarIcon className="h-4 w-4" aria-hidden="true" />
            <span>{value}</span>
          </div>
        </div>
        
        <div className={`grid grid-cols-2 gap-3 mb-4 text-sm ${collapsed ? 'hidden' : ''}`}>
          <div className="flex items-start gap-2">
            <EnvelopeIcon className="h-4 w-4 text-gray-400 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-gray-500">Email</p>
              <p className="text-gray-900 truncate">{email}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <PhoneIcon className="h-4 w-4 text-gray-400 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-gray-500">Telefon</p>
              <p className="text-gray-900">{phone}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            {getSourceIcon()}
            <div>
              <p className="text-gray-500">Sursă</p>
              <p className="text-gray-900">{source}</p>
            </div>
          </div>
          <div>
            <p className="text-gray-500">Ultimul contact</p>
            <p className="text-gray-900 inline-flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${getFreshnessColor()}`}></span>
              {lastContact}
            </p>
          </div>
        </div>
        
        {/* Action strip */}
        <div className="flex gap-2">
          <button type="button" onClick={onContact} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs py-2 px-3 h-10 rounded-md inline-flex items-center justify-center gap-2">
            <PhoneIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Contactează</span>
          </button>
          <button type="button" onClick={onEdit} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs py-2 px-3 h-10 rounded-md inline-flex items-center justify-center gap-2">
            <EllipsisHorizontalIcon className="h-5 w-5" />
            <span className="hidden sm:inline">Editează</span>
          </button>
          <button type="button" onClick={nextStage} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs py-2 px-3 h-10 rounded-md inline-flex items-center justify-center gap-2">
            <CheckCircleIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Avansează</span>
          </button>
        </div>
      </div>
    </div>
  );
}
