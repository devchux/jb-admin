"use client";
import BillPaymentDashboard from "@/components/dashboard/BillPaymentDashboard";
import OperationsSummary from "@/components/dashboard/OperationsSummary";
import TransactionMetrics from "@/components/dashboard/TransactionMetrics";
import AirtimeDataTransactions from "@/components/tables/transactions/AirtimeData";
import ElectricityTransactions from "@/components/tables/transactions/Electricity";
import JaizToJaiz from "@/components/tables/transactions/JaizToJaiz";
import JaizToOthers from "@/components/tables/transactions/JaiztoOthers";
import MobilePayments from "@/components/tables/transactions/MobilePayment";
import NQRTransactions from "@/components/tables/transactions/NQR";
import OmniPayments from "@/components/tables/transactions/OmniPayment";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { DashboardTabsList, DashboardTabsTrigger } from "@/components/dashboard/DashboardTabs";
import { useState } from "react";

const Page = () => {
  const [activeTab, setActiveTab] = useState("jaiz-to-jaiz");

  const tabs = [
    {
      id: "jaiz-to-jaiz",
      Table: JaizToJaiz,
      label: "Jaiz to Jaiz Transfers",
      metricService: "JAIZ_TO_JAIZ",
    },
    {
      id: "jaiz-to-other-banks",
      Table: JaizToOthers,
      label: "Jaiz to Other Banks Transfers",
      metricService: "INTERBANK",
    },
    {
      id: "omni-payments",
      Table: OmniPayments,
      label: "Omni Bill Payments",
      metricService: "ALL_SERVICES",
    },
    {
      id: "mobile-payments",
      Table: MobilePayments,
      label: "Mobile Bill Payments",
      metricService: "ALL_SERVICES",
    },
    {
      id: "electricity-transactions",
      Table: ElectricityTransactions,
      label: "Electricity",
      metricService: "ELECTRICITY",
    },
    {
      id: "airtime-data",
      Table: AirtimeDataTransactions,
      label: "Airtime & Data",
      metricService: "AIRTIME_DATA",
    },
    {
      id: "nqr-transactions",
      Table: NQRTransactions,
      label: "NQR",
      metricService: "ALL_SERVICES",
    },
  ];

  const activeTabDetails =
    tabs.find((tab) => tab.id === activeTab) || tabs[0];

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Transactions</h1>
      </header>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="min-w-0 gap-5">
        <DashboardTabsList aria-label="Transaction types">
          {tabs.map(({ id, label }) => (
            <DashboardTabsTrigger key={id} value={id}>
              {label}
            </DashboardTabsTrigger>
          ))}
        </DashboardTabsList>

        {activeTabDetails.metricService !== "ALL_SERVICES" && (
          <TransactionMetrics
            service={activeTabDetails.metricService}
            title={activeTabDetails.label}
          />
        )}

        {tabs.map(({ id, Table }) => (
          <TabsContent key={id} value={id} className="min-w-0">
            <Card>
              <CardContent className="px-4 sm:px-6">
                <Table />
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      <details className="rounded-xl border bg-card text-card-foreground">
        <summary className="cursor-pointer rounded-xl px-4 py-3 font-semibold sm:px-6">
          Operations overview
        </summary>
        <div className="flex flex-col gap-6 border-t p-4 sm:p-6">
          <TransactionMetrics service="ALL_SERVICES" title="All services" />
          <OperationsSummary variant="transfers" compact />
          <OperationsSummary variant="bill-payments" compact />
          <BillPaymentDashboard />
        </div>
      </details>
    </div>
  );
};

export default Page;
