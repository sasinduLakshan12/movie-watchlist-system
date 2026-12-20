import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  CartesianGrid,
} from 'recharts'
import { Clock, Eye, Film, Star, Heart, ChartNoAxesColumn } from 'lucide-react'
import { useMovies } from '../../context/MovieContext'
import EmptyState from '../../components/EmptyState'

const CHART_COLORS = [
  '#E50914',
  '#3B82F6',
  '#10B981',
  '#FACC15',
  '#A855F7',
  '#F97316',
  '#06B6D4',
  '#EC4899',
]

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null
  return (
    <div className="rounded-xl border border-white/10 bg-[#0B1220] px-3.5 py-2.5 text-xs text-white shadow-xl">
      {label && <p className="mb-1 font-semibold text-gray-300">{label}</p>}
      {payload.map((entry, idx) => (
        <p key={idx} className="text-gray-200">
          {entry.name}: <span className="font-bold text-white">{entry.value}</span>
        </p>
      ))}
    </div>
  )
}

export default function Statistics() {
  const { statistics, movies, loading, openCreateModal } = useMovies()

  if (loading && !statistics) {
    return (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-72 animate-pulse rounded-2xl bg-[#1A2638]" />
        ))}
      </div>
    )
  }

  if (!statistics || movies.length === 0) {
    return (
      <EmptyState
        icon={ChartNoAxesColumn}
        title="No statistics available yet"
        description="Add movies and mark them as watched to see genre distribution, viewing activity, and total watch time."
        actionLabel="Add Your First Movie"
        onAction={openCreateModal}
      />
    )
  }

  const hours = Math.floor(statistics.totalWatchTimeMinutes / 60)
  const mins = statistics.totalWatchTimeMinutes % 60

  const summaryCards = [
    {
      label: 'Total Collection',
      value: statistics.totalMovies,
      sub: `${statistics.watchlistCount} in watchlist`,
      icon: Film,
      color: 'text-blue-400',
    },
    {
      label: 'Movies Watched',
      value: statistics.watchedCount,
      sub: `${statistics.favoritesCount} favorites`,
      icon: Eye,
      color: 'text-emerald-400',
    },
    {
      label: 'Total Watch Time',
      value: `${hours}h ${mins}m`,
      sub: `${statistics.totalWatchTimeMinutes} minutes total`,
      icon: Clock,
      color: 'text-purple-400',
    },
    {
      label: 'Average Rating',
      value: statistics.averageRating > 0 ? `${statistics.averageRating}/10` : '—',
      sub: `${statistics.ratedCount} rated movies`,
      icon: Star,
      color: 'text-[#FACC15]',
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">
          Viewing Insights
        </p>
        <h1 className="mt-2 text-3xl font-bold">Movie Statistics</h1>
        <p className="mt-1 text-sm text-gray-400">
          Analytics across your genres, ratings, and viewing history.
        </p>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-white/5 bg-[#1A2638] p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-400">
                  {card.label}
                </span>
                <Icon size={20} className={card.color} />
              </div>
              <p className="mt-3 text-2xl font-bold text-white">{card.value}</p>
              <p className="mt-1 text-xs text-gray-500">{card.sub}</p>
            </div>
          )
        })}
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Genre Distribution */}
        <section className="rounded-2xl border border-white/5 bg-[#1A2638] p-6">
          <h2 className="text-lg font-bold text-white">Genre Distribution</h2>
          <p className="mt-1 text-xs text-gray-400">
            Number of movies in each genre
          </p>

          <div className="mt-6 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={statistics.genreDistribution}
                margin={{ top: 10, right: 16, left: -16, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#243044" />
                <XAxis
                  dataKey="genre"
                  tick={{ fill: '#9CA3AF', fontSize: 12 }}
                  axisLine={{ stroke: '#374151' }}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#9CA3AF', fontSize: 12 }}
                  axisLine={{ stroke: '#374151' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar
                  dataKey="count"
                  name="Movies"
                  fill="#E50914"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Viewing Activity */}
        <section className="rounded-2xl border border-white/5 bg-[#1A2638] p-6">
          <h2 className="text-lg font-bold text-white">Viewing Activity</h2>
          <p className="mt-1 text-xs text-gray-400">
            Movies completed over time (by month)
          </p>

          {statistics.viewingActivity.length === 0 ? (
            <div className="flex h-72 items-center justify-center text-sm text-gray-500">
              Mark movies as watched to visualize your monthly viewing activity.
            </div>
          ) : (
            <div className="mt-6 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={statistics.viewingActivity}
                  margin={{ top: 10, right: 16, left: -16, bottom: 5 }}
                >
                  <defs>
                    <linearGradient id="watchedGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#243044" />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: '#9CA3AF', fontSize: 12 }}
                    axisLine={{ stroke: '#374151' }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#9CA3AF', fontSize: 12 }}
                    axisLine={{ stroke: '#374151' }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="watched"
                    name="Watched"
                    stroke="#10B981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#watchedGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Watch Status Breakdown */}
        <section className="rounded-2xl border border-white/5 bg-[#1A2638] p-6">
          <h2 className="text-lg font-bold text-white">Watch Status Breakdown</h2>
          <p className="mt-1 text-xs text-gray-400">
            Watched vs Watching vs Planned
          </p>

          <div className="mt-4 grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statistics.statusBreakdown}
                    dataKey="count"
                    nameKey="label"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={4}
                  >
                    {statistics.statusBreakdown.map((entry, idx) => (
                      <Cell
                        key={entry.status}
                        fill={CHART_COLORS[idx % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-3">
              {statistics.statusBreakdown.map((item, idx) => (
                <div
                  key={item.status}
                  className="flex items-center justify-between rounded-xl border border-white/5 bg-[#101827]/70 px-4 py-3"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{
                        backgroundColor:
                          CHART_COLORS[idx % CHART_COLORS.length],
                      }}
                    />
                    <span className="text-sm font-medium text-gray-200">
                      {item.label}
                    </span>
                  </div>
                  <span className="text-sm font-bold text-white">
                    {item.count}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between rounded-xl border border-white/5 bg-[#101827]/70 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <Heart size={14} className="text-[#E50914]" fill="currentColor" />
                  <span className="text-sm font-medium text-gray-200">
                    Favorites
                  </span>
                </div>
                <span className="text-sm font-bold text-white">
                  {statistics.favoritesCount}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Rating Distribution */}
        <section className="rounded-2xl border border-white/5 bg-[#1A2638] p-6">
          <h2 className="text-lg font-bold text-white">Rating Distribution</h2>
          <p className="mt-1 text-xs text-gray-400">
            Frequency of personal ratings (1–10)
          </p>

          <div className="mt-6 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={statistics.ratingDistribution}
                margin={{ top: 10, right: 16, left: -16, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#243044" />
                <XAxis
                  dataKey="rating"
                  tick={{ fill: '#9CA3AF', fontSize: 12 }}
                  axisLine={{ stroke: '#374151' }}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#9CA3AF', fontSize: 12 }}
                  axisLine={{ stroke: '#374151' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar
                  dataKey="count"
                  name="Movies"
                  fill="#FACC15"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  )
}
