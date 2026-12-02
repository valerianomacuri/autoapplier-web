import { InterviewsByTypeChart } from '@/presentation/components/dashboard/InterviewsByTypeChart'
import { KpiGrid } from '@/presentation/components/dashboard/KpiGrid'
import { SeriesChart } from '@/presentation/components/dashboard/SeriesChart'

export function DashboardPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 p-4">
      <KpiGrid />
      <SeriesChart
        title="Aplicaciones"
        metric="applications"
        unit="Aplicaciones"
        ctaTo="/applications"
        ctaLabel="Registrar aplicaciones"
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <InterviewsByTypeChart />
        <SeriesChart
          title="Entrevistas"
          metric="interviews"
          unit="Entrevistas"
          ctaTo="/interviews"
          ctaLabel="Registrar una entrevista"
        />
      </div>
    </div>
  )
}
