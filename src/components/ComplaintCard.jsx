const STATUS_MAP = {
  new: { label: 'Yangi', classes: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  done: { label: 'Bajarildi', classes: 'bg-green-100 text-green-700 border-green-200' },
}

const CATEGORY_ICONS = {
  default: '📋',
  'Kommunal xizmatlar': '🏗️',
  'Yo\'l va transport': '🚗',
  'Ta\'lim': '🎓',
  'Tibbiyot': '🏥',
  'Ekologiya': '🌿',
  'Boshqa': '📌',
}

export default function ComplaintCard({ complaint, showUser = false, onReply }) {
  const status = STATUS_MAP[complaint.status] || STATUS_MAP.new
  const categoryIcon = CATEGORY_ICONS[complaint.category] || CATEGORY_ICONS.default

  function formatDate(iso) {
    return new Date(iso).toLocaleString('uz-UZ', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })
  }

  return (
    <div className="card hover:shadow-md transition-shadow duration-200">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xl">{categoryIcon}</span>
          <div className="min-w-0">
            <h3 className="font-semibold text-gray-900 truncate">{complaint.title}</h3>
            <p className="text-xs text-gray-400 mt-0.5">{complaint.category}</p>
          </div>
        </div>
        <span className={`shrink-0 text-xs font-medium px-2.5 py-1 rounded-full border ${status.classes}`}>
          {status.label}
        </span>
      </div>

      {/* Body */}
      <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">{complaint.description}</p>

      {/* Admin reply */}
      {complaint.admin_reply && (
        <div className="mt-3 p-3 bg-blue-50 border border-blue-100 rounded-xl">
          <p className="text-xs font-medium text-blue-700 mb-1">Admin javobi:</p>
          <p className="text-sm text-blue-800">{complaint.admin_reply}</p>
        </div>
      )}

      {/* Footer */}
      <div className="mt-3 flex items-center justify-between">
        <p className="text-xs text-gray-400">{formatDate(complaint.created_at)}</p>
        {onReply && complaint.status === 'new' && (
          <button
            onClick={() => onReply(complaint)}
            className="text-xs font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
          >
            Javob berish
          </button>
        )}
      </div>
    </div>
  )
}
