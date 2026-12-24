import { EventList } from './features/events/EventList'

function App() {
  return (
    <>
      <header className="site-header">
        <a href="/" className="brand">
          SlotWise
        </a>
      </header>
      <main className="page">
        <h1>Upcoming events</h1>
        <EventList />
      </main>
    </>
  )
}

export default App
