import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { stringToColor, useAppSelector } from "../utils";
import { useMemo } from "react";

export default function DonutChart() {
  const { list } = useAppSelector((state) => state.tokens);

  const data = useMemo(() => {
    return list.map((token) => ({ name: token.name, value: token.value }));
  }, [list]);

  return (
    <div className="w-40 h-40">
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={40}
            outerRadius={75}
            paddingAngle={2}
            dataKey="value"
          >
            {data.map((token) => (
              <Cell key={token.name} fill={stringToColor(token.name)} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
