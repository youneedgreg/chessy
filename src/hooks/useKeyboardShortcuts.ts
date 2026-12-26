import { useEffect } from 'react';

export interface KeyboardActions {
    onNextMove?: () => void;
    onPrevMove?: () => void;
    onFirstMove?: () => void;
    onLastMove?: () => void;
    onUndo?: () => void;
    onRedo?: () => void;
    onToggleExplanation?: () => void;
    onShowShortcuts?: () => void;
}

// Both boards use -1 for the position before the first move.
export function historyActions(index: number, lastIndex: number, goTo: (index: number) => void) {
    return {
        onNextMove: index < lastIndex ? () => goTo(index + 1) : undefined,
        onPrevMove: index > -1 ? () => goTo(index - 1) : undefined,
        onFirstMove: index > -1 ? () => goTo(-1) : undefined,
        onLastMove: index < lastIndex ? () => goTo(lastIndex) : undefined,
    };
}

// Leave modified keys to the browser except for the supported shortcuts.
function shortcutKey({ key, altKey, ctrlKey, metaKey, shiftKey }: KeyboardEvent) {
    if (altKey || (ctrlKey && metaKey)) return;
    if (ctrlKey || metaKey) {
        if (key.toLowerCase() === 'z') return shiftKey ? 'Redo' : 'Undo';
        if (!shiftKey && key.toLowerCase() === 'y') return 'Redo';
        return;
    }
    if (key === '?' || (shiftKey && key === '/')) return '?';
    if (!shiftKey && (key.startsWith('Arrow') || key === ' ')) return key;
}

export function useKeyboardShortcuts(actions: KeyboardActions, lastMoveLabel = 'Game End') {
    const shortcuts = [
        { key: 'Undo', label: 'Undo Move', keys: ['Ctrl', 'Z'], action: actions.onUndo },
        { key: 'Redo', label: 'Redo Move', keys: ['Ctrl', 'Y'], action: actions.onRedo },
        { key: 'ArrowRight', label: 'Next Move', keys: ['→'], action: actions.onNextMove },
        { key: 'ArrowLeft', label: 'Previous Move', keys: ['←'], action: actions.onPrevMove },
        { key: 'ArrowUp', label: 'Game Start', keys: ['↑'], action: actions.onFirstMove },
        { key: 'ArrowDown', label: lastMoveLabel, keys: ['↓'], action: actions.onLastMove },
        { key: ' ', label: 'Explanation', keys: ['Space'], action: actions.onToggleExplanation },
        { key: '?', label: 'Shortcuts', keys: ['?'], action: actions.onShowShortcuts },
    ].filter(shortcut => shortcut.action);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.defaultPrevented || event.isComposing) return;
            const key = shortcutKey(event);
            if (!key) return;
            const action = shortcuts.find(shortcut => shortcut.key === key)?.action;
            if (!action) return;

            const target = event.target;
            if (target instanceof HTMLElement && target.isContentEditable) return;
            if (target instanceof Element && target.closest(
                'input, textarea, select, button, a, [contenteditable], [role="button"], dialog, [role="dialog"]'
            )) return;
            // The post-game dialog can be open even when focus is outside it.
            if (document.querySelector('dialog[open], [aria-modal="true"]')) return;

            event.preventDefault();
            action();
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [shortcuts]);

    return shortcuts;
}
