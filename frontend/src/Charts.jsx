import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from 'recharts';

function Charts({ stats }) {

  const emailData = [
    { name: 'Ham', value: stats.ham },
    { name: 'Spam', value: stats.spam }
  ];

  const COLORS = ['#3b82f6', '#a855f7'];

  const barData = [
    { name: 'Ham Emails', count: stats.ham },
    { name: 'Spam Emails', count: stats.spam }
  ];

  return (
    <div className="charts">

      {/* Email Distribution */}
      <div className="chart-card">
        <h2>Email Distribution</h2>

        {stats.total === 0 ? (
          <p>No emails analyzed yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={emailData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {emailData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index]}
                  />
                ))}
              </Pie>

              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}

        <h3>Total Emails Analyzed: {stats.total}</h3>
      </div>

      {/* Spam and Ham Comparison */}
      <div className="chart-card">
        <h2>Spam vs Ham Detection</h2>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={barData}>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#334155"
            />

            <XAxis
              dataKey="name"
              stroke="#cbd5e1"
            />

            <YAxis
              allowDecimals={false}
              stroke="#cbd5e1"
            />

            <Tooltip />
            <Legend />

            <Bar
              dataKey="count"
              fill="#3b82f6"
              name="Emails Detected"
              radius={[6, 6, 0, 0]}
            />

          </BarChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
}

export default Charts;