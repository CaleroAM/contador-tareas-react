import { useState, useEffect, useMemo } from 'react'

// leo lo guardado en localStorage (reto de persistencia)
const tareasGuardadas = () => JSON.parse(localStorage.getItem('tareas')) || []

function App() {
  const [tareas, setTareas] = useState(tareasGuardadas)
  const [nuevaTarea, setNuevaTarea] = useState('')
  const [duracion, setDuracion] = useState('')
  const [filtro, setFiltro] = useState('todas')
  const [hora, setHora] = useState(() => new Date())

  // useMemo: el total solo se recalcula cuando cambian las tareas
  const tiempoTotal = useMemo(() => {
    console.log('Calculando tiempo total...')
    return tareas.reduce((total, tarea) => total + tarea.duracion, 0)
  }, [tareas])

  // useEffect: cambiar el título de la pestaña cuando cambia el total
  useEffect(() => {
    document.title = `Total: ${tiempoTotal} minutos`
  }, [tiempoTotal])

  // useEffect: guardar en localStorage cada vez que cambian las tareas
  useEffect(() => {
    localStorage.setItem('tareas', JSON.stringify(tareas))
  }, [tareas])

  // useEffect: reloj que se actualiza cada segundo (y se limpia al desmontar)
  useEffect(() => {
    const id = setInterval(() => setHora(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const agregarTarea = (e) => {
    e.preventDefault()
    const minutos = parseInt(duracion)
    if (nuevaTarea.trim() && minutos > 0) {
      setTareas([...tareas, { id: Date.now(), nombre: nuevaTarea.trim(), duracion: minutos }])
      setNuevaTarea('')
      setDuracion('')
    }
  }

  const eliminarTarea = (id) => setTareas(tareas.filter((t) => t.id !== id))

  // reto: filtrar por duración
  const tareasFiltradas = useMemo(() => {
    if (filtro === 'cortas') return tareas.filter((t) => t.duracion <= 30)
    if (filtro === 'largas') return tareas.filter((t) => t.duracion > 30)
    return tareas
  }, [tareas, filtro])

  const horas = Math.floor(tiempoTotal / 60)
  const minutos = tiempoTotal % 60

  return (
    <main>
      <header>
        <h1>⏱️ Contador de Tareas</h1>
        <span className="reloj">{hora.toLocaleTimeString()}</span>
      </header>

      <form onSubmit={agregarTarea}>
        <input
          type="text"
          value={nuevaTarea}
          onChange={(e) => setNuevaTarea(e.target.value)}
          placeholder="Nombre de la tarea"
        />
        <input
          type="number"
          min="1"
          value={duracion}
          onChange={(e) => setDuracion(e.target.value)}
          placeholder="Minutos"
        />
        <button type="submit">Agregar tarea</button>
      </form>

      <div className="filtros">
        {['todas', 'cortas', 'largas'].map((f) => (
          <button
            key={f}
            className={filtro === f ? 'activo' : ''}
            onClick={() => setFiltro(f)}
          >
            {f === 'todas' ? 'Todas' : f === 'cortas' ? '≤ 30 min' : '> 30 min'}
          </button>
        ))}
      </div>

      <h2>Tareas</h2>
      {tareasFiltradas.length === 0 ? (
        <p className="vacio">No hay tareas aquí todavía.</p>
      ) : (
        <ul>
          {tareasFiltradas.map((tarea) => (
            <li key={tarea.id}>
              <span>{tarea.nombre}</span>
              <span>
                {tarea.duracion} min
                <button className="borrar" onClick={() => eliminarTarea(tarea.id)}>✕</button>
              </span>
            </li>
          ))}
        </ul>
      )}

      <h3 className="total">
        Total de tiempo: {tiempoTotal} minutos
        {tiempoTotal >= 60 && <small> ({horas} h {minutos} min)</small>}
      </h3>
    </main>
  )
}

export default App
