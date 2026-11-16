import { useEffect, useState } from 'react'
import { Card, CoachMarks, InstallBanner, type CoachStep } from '../../shared/ui'
import { useAppStore } from '../../shared/stores/appStore'

const steps: CoachStep[] = [
  { selector: '#rides-hero', title: 'ViceRides', body: 'Pide tu viaje en segundos desde aquí.' },
  { selector: '#rides-dest', title: 'Destino', body: 'Indica a dónde quieres ir.' },
]

export default function RidesHomePage() {
  const setLastProduct = useAppStore((s) => s.setLastProduct)
  const [coach, setCoach] = useState(false)
  useEffect(() => { setLastProduct('rides') }, [setLastProduct])
  useEffect(() => {
    const key = 'vice-coach-rides'
    if (!localStorage.getItem(key)) { setCoach(true); localStorage.setItem(key, '1') }
  }, [])
  return (
    <div className="p-4 md:p-8 space-y-4 max-w-4xl mx-auto">
      <InstallBanner />
      <Card id="rides-hero" className="p-6">
        <h1 className="font-display text-2xl text-vice-cyan">ViceRides</h1>
        <p className="text-vice-muted mt-2">Home de viajes con mapa (placeholder). Próximamente: mapa, origen/destino y cotización.</p>
      </Card>
      <Card id="rides-dest" className="p-4 space-y-2">
        <input className="w-full h-11 rounded-input bg-white/5 border border-white/15 px-4 text-vice-text" placeholder="¿A dónde vas?" />
        <input className="w-full h-11 rounded-input bg-white/5 border border-white/15 px-4 text-vice-text" placeholder="Origen" />
      </Card>
      <CoachMarks steps={steps} open={coach} onClose={() => setCoach(false)} />
    </div>
  )
}
