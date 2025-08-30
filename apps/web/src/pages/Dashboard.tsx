import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, DollarSign, CreditCard, Target, AlertTriangle } from "lucide-react";

const Dashboard = () => {
  // Mock data - will be replaced with real API calls
  const stats = [
    {
      title: "Total Balance",
      value: "$12,345.67",
      change: "+12.5%",
      trend: "up",
      icon: DollarSign,
    },
    {
      title: "Monthly Expenses",
      value: "$3,456.78",
      change: "-8.2%",
      trend: "down",
      icon: CreditCard,
    },
    {
      title: "Budget Remaining",
      value: "$1,234.56",
      change: "68%",
      trend: "up",
      icon: Target,
    },
    {
      title: "Alerts",
      value: "3",
      change: "New",
      trend: "neutral",
      icon: AlertTriangle,
    },
  ];

  const recentTransactions = [
    {
      id: "1",
      description: "Grocery Shopping",
      amount: -89.45,
      category: "Food",
      date: "2024-01-15",
    },
    {
      id: "2",
      description: "Salary Deposit",
      amount: 3500.00,
      category: "Income",
      date: "2024-01-15",
    },
    {
      id: "3",
      description: "Netflix Subscription",
      amount: -15.99,
      category: "Entertainment",
      date: "2024-01-14",
    },
    {
      id: "4",
      description: "Gas Station",
      amount: -45.20,
      category: "Transportation",
      date: "2024-01-14",
    },
    {
      id: "5",
      description: "Coffee Shop",
      amount: -7.50,
      category: "Food",
      date: "2024-01-13",
    },
  ];

  const aiInsights = [
    {
      title: "Spending Pattern Alert",
      description: "You're spending 23% more on dining out this month compared to last month.",
      type: "warning",
    },
    {
      title: "Budget Recommendation",
      description: "Based on your spending habits, consider increasing your entertainment budget by $50.",
      type: "info",
    },
    {
      title: "Savings Opportunity",
      description: "You could save $120/month by switching to a different phone plan.",
      type: "success",
    },
  ];

  return (
    <div className="flex-1 space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="flex items-center space-x-2">
          <Button variant="outline">Export Data</Button>
          <Button>Add Transaction</Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="flex items-center text-xs text-muted-foreground">
                {stat.trend === "up" && <TrendingUp className="mr-1 h-3 w-3 text-green-500" />}
                {stat.trend === "down" && <TrendingDown className="mr-1 h-3 w-3 text-red-500" />}
                <span className={stat.trend === "up" ? "text-green-500" : stat.trend === "down" ? "text-red-500" : ""}>
                  {stat.change}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        {/* Recent Transactions */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>Your latest financial activity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentTransactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium leading-none">{transaction.description}</p>
                      <p className="text-xs text-muted-foreground">{transaction.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline">{transaction.category}</Badge>
                    <span className={`text-sm font-medium ${
                      transaction.amount > 0 ? "text-green-600" : "text-red-600"
                    }`}>
                      {transaction.amount > 0 ? "+" : ""}${Math.abs(transaction.amount).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* AI Insights */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>AI Insights</CardTitle>
            <CardDescription>Personalized financial recommendations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {aiInsights.map((insight, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <h4 className="text-sm font-medium">{insight.title}</h4>
                    <Badge 
                      variant={
                        insight.type === "warning" ? "destructive" : 
                        insight.type === "success" ? "default" : "secondary"
                      }
                    >
                      {insight.type}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{insight.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;