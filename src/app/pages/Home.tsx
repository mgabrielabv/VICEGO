import { Link } from 'react-router-dom'
import { BrandLogo } from '../../shared/brand'
import { Button, Card } from '../../shared/ui'

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <Card className="max-w-xl w-full text-center space-y-6 p-8">
        <div className="flex justify-center gap-6 flex-wrap">
          <BrandLogo variant="go" size={160} />
          <BrandLogo variant="rides" size={160} />
        </div>
        <div>
          <h1 className="font-display text-2xl text-vice-text">ViceGO & ViceRides</h1>
          <p className="text-vice-muted mt-2">Base de Fase 1 lista. Explora componentes y marca en la guía de estilo.</p>
        </div>
        <div className="flex justify-center gap-3 flex-wrap">
          <Link to="/styleguide"><Button variant="primary">Ver Styleguide</Button></Link>
          <Link to="/go"><Button variant="secondary">ViceGO</Button></Link>
          <Link to="/rides"><Button variant="ghost">ViceRides</Button></Link>
        </div>
      </Card>
    </div>
  )
}
