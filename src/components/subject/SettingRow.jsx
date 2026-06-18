export default function SettingRow({ title, description, action }) {
  return (
    <div className="flex items-center justify-between py-4 border-b border-zinc-100 dark:border-zinc-800 last:border-0">
      <div className="pr-4">
        <p className="text-sm font-medium text-zinc-900 dark:text-white">{title}</p>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 max-w-[200px] sm:max-w-none">{description}</p>
      </div>
      <div className="shrink-0">{action}</div>
    </div>
  )
}
