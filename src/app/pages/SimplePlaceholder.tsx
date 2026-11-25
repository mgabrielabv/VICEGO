import { Card } from '../../shared/ui'

export default function SimplePlaceholder({ title }: { title: string }) {
  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto">
      <Card className="p-6">
        <h1 className="font-display text-xl text-vice-text">{title}</h1>
        <p className="text-vice-muted mt-2">Próximamente.</p>
      </Card>
    </div>
  )
}
