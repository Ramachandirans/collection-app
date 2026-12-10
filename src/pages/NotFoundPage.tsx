import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section className="mvp-view empty-state">
      <strong>Page not found</strong>
      <Link to="/">Go to Today</Link>
    </section>
  )
}
