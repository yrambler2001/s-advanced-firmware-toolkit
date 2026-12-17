import type { SubmitEvent } from "react";

export function Icon({ name }: { name: string }) {
    return <svg aria-hidden="true"><use href={"#" + name} /></svg>;
}

export function submitFile(action: (file: File) => void) {
    return (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        const file = event.currentTarget.querySelector("input")?.files?.[0];
        if (file) action(file);
    };
}

export function Submit({ disabled, label }: { disabled: boolean; label: string }) {
    return <button className="primary" disabled={disabled}><Icon name="upload" />{label}</button>;
}
