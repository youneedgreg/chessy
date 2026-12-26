import React, { useEffect, useRef } from 'react';

export interface ShortcutDef {
    label: string;
    keys: string[];
}

interface ShortcutsModalProps {
    open: boolean;
    onClose: () => void;
    shortcuts: ShortcutDef[];
}

export default function ShortcutsModal({ open, onClose, shortcuts }: ShortcutsModalProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);

    // Let the browser keep focus inside help and handle Escape.
    useEffect(() => {
        if (open) dialogRef.current?.showModal();
        else dialogRef.current?.close();
    }, [open]);

    return (
        <dialog ref={dialogRef} aria-labelledby="shortcuts-title" onCancel={onClose}
            className="m-auto w-full max-w-md p-4 sm:p-0 bg-transparent backdrop:bg-black/80 backdrop:backdrop-blur-sm"
            onClick={onClose}>
            <div className="bg-neutral-800 rounded-xl border border-white/10 p-6 max-w-md w-full shadow-2xl"
                onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-6">
                    <h2 id="shortcuts-title" className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                        Keyboard Shortcuts
                    </h2>
                    <button
                        aria-label="Close"
                        onClick={onClose}
                        className="p-1 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-white"
                    >
                        ✕
                    </button>
                </div>

                <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-8 text-sm">
                        {shortcuts.map((s, i) => (
                            <ShortcutRow key={i} label={s.label} keys={s.keys} />
                        ))}
                        <ShortcutRow label="Close" keys={['Esc']} />
                    </div>
                </div>

                <div className="mt-8 text-center text-xs text-gray-400">
                    Board shortcuts pause while using controls or dialogs.
                </div>
            </div>
        </dialog>
    );
}

const ShortcutRow = ({ label, keys }: { label: string, keys: string[] }) => (
    <div className="flex justify-between items-center group">
        <span className="text-gray-400 group-hover:text-gray-200 transition-colors">{label}</span>
        <div className="flex gap-1">
            {keys.map((k, i) => (
                <kbd key={i} className="min-w-[24px] text-center px-1.5 py-0.5 rounded bg-white/10 border border-white/20 text-xs font-mono text-gray-300 shadow-sm">
                    {k}
                </kbd>
            ))}
        </div>
    </div>
);
