import { useMemo, useState } from 'react'
import './App.css'

type TaskStatus = 'Активная задача' | 'задача выполнена' | 'задача отменена'

type TaskField = 'title' | 'description' | 'dueDate' | 'status'

interface Task {
  id: number
  title: string
  description: string
  dueDate: string
  status: TaskStatus
}

type Filter = 'all' | 'active' | 'completed'

interface EditingCell {
  taskId: number
  field: TaskField
}

interface TaskFormState {
  description: string
  dueDate: string
  status: TaskStatus
}

interface TaskFormErrors {
  description?: string
  dueDate?: string
}

const initialFormState: TaskFormState = {
  description: '',
  dueDate: '',
  status: 'Активная задача',
}

function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [filter, setFilter] = useState<Filter>('all')

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState<TaskFormState>(initialFormState)
  const [formErrors, setFormErrors] = useState<TaskFormErrors>({})

  const [editingCell, setEditingCell] = useState<EditingCell | null>(null)
  const [editingValue, setEditingValue] = useState<string>('')
  const [originalValue, setOriginalValue] = useState<string>('')

  const filteredTasks = useMemo(() => {
    if (filter === 'active') {
      return tasks.filter((task) => task.status === 'Активная задача')
    }

    if (filter === 'completed') {
      return tasks.filter(
        (task) =>
          task.status === 'задача выполнена' || task.status === 'задача отменена',
      )
    }

    return tasks
  }, [tasks, filter])

  const openModal = () => {
    setForm(initialFormState)
    setFormErrors({})
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
  }

  const handleFormChange = (
    field: keyof TaskFormState,
    value: string | TaskStatus,
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }))

    // Снимаем ошибку при изменении соответствующего поля
    if (field in formErrors) {
      setFormErrors((prev) => ({
        ...prev,
        [field]: undefined,
      }))
    }
  }

  const validateForm = (): boolean => {
    const errors: TaskFormErrors = {}

    if (!form.description.trim()) {
      errors.description = 'Добавьте описание задачи'
    }
    if (!form.dueDate) {
      errors.dueDate = 'Выберите дату'
    }

    setFormErrors(errors)

    return Object.keys(errors).length === 0
  }

  const handleCreateTask = (event: React.FormEvent) => {
    event.preventDefault()

    if (!validateForm()) {
      return
    }

    const newTask: Task = {
      id: Date.now(),
      title: form.description.trim(),
      description: form.description.trim(),
      dueDate: form.dueDate,
      status: form.status,
    }

    setTasks((prev) => [...prev, newTask])
    setIsModalOpen(false)
    setForm(initialFormState)
  }

  const handleDeleteTask = (taskId: number) => {
    setTasks((prev) => prev.filter((task) => task.id !== taskId))
  }

  const startEditingCell = (task: Task, field: TaskField) => {
    setEditingCell({ taskId: task.id, field })
    setOriginalValue(String(task[field]))
    setEditingValue(String(task[field]))
  }

  const finishEditingCell = () => {
    if (!editingCell) return

    const { taskId, field } = editingCell
    const trimmedValue = editingValue.trim()

    // Не позволяем сохранять пустые значения
    if (!trimmedValue) {
      setEditingValue(originalValue)
      setEditingCell(null)
      return
    }

    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task

        if (field === 'status') {
          return {
            ...task,
            status: trimmedValue as TaskStatus,
          }
        }

        return {
          ...task,
          [field]: trimmedValue,
        }
      }),
    )

    setEditingCell(null)
  }

  const handleCellKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.currentTarget.blur()
    }
    if (event.key === 'Escape') {
      setEditingValue(originalValue)
      setEditingCell(null)
    }
  }

  const today = new Date().toISOString().slice(0, 10)

  return (
    <div className="app-root">
      <div className="app">
        <header className="app-header">
          <div>
            <h1 className="app-title">Список задач</h1>
            <p className="app-subtitle">
              Управляйте задачами: создавайте, редактируйте, завершайте и
              отменяйте.
            </p>
          </div>

          <button className="primary-button" onClick={openModal}>
            Добавить задачу
          </button>
        </header>

        <div className="filters">
          <button
            type="button"
            className={`filter-button ${
              filter === 'all' ? 'filter-button--active' : ''
            }`}
            onClick={() => setFilter('all')}
          >
            Все задачи
          </button>
          <button
            type="button"
            className={`filter-button ${
              filter === 'active' ? 'filter-button--active' : ''
            }`}
            onClick={() => setFilter('active')}
          >
            Активные задачи
          </button>
          <button
            type="button"
            className={`filter-button ${
              filter === 'completed' ? 'filter-button--active' : ''
            }`}
            onClick={() => setFilter('completed')}
          >
                Выполненные задачи
          </button>
        </div>

        <div className="table-wrapper">
          {filteredTasks.length === 0 ? (
            <div className="empty-state">
              <p className="empty-title">Задач пока нет</p>
              <p className="empty-subtitle">
                Нажмите «Добавить задачу», чтобы создать первую.
              </p>
            </div>
          ) : (
            <table className="tasks-table">
              <thead>
                <tr>
                  <th>Описание</th>
                  <th>Статус</th>
                  <th>Дедлайн</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filteredTasks.map((task) => (
                  <tr key={task.id}>
                    <td>
                      {editingCell &&
                      editingCell.taskId === task.id &&
                      editingCell.field === 'description' ? (
                        <input
                          className="cell-input"
                          autoFocus
                          value={editingValue}
                          onChange={(event) =>
                            setEditingValue(event.target.value)
                          }
                          onBlur={finishEditingCell}
                          onKeyDown={handleCellKeyDown}
                        />
                      ) : (
                        <button
                          type="button"
                          className="cell-button cell-button--muted"
                          onClick={() => startEditingCell(task, 'description')}
                        >
                          {task.description}
                        </button>
                      )}
                    </td>
                    <td>
                      {editingCell &&
                      editingCell.taskId === task.id &&
                      editingCell.field === 'status' ? (
                        <select
                          className="cell-select"
                          autoFocus
                          value={editingValue}
                          onChange={(event) =>
                            setEditingValue(event.target.value)
                          }
                          onBlur={finishEditingCell}
                        >
                          <option value="Активная задача">Активная задача</option>
                          <option value="задача выполнена">задача выполнена</option>
                          <option value="задача отменена">задача отменена</option>
                        </select>
                      ) : (
                        <button
                          type="button"
                          className={`cell-button status-badge status-badge--${
                            task.status === 'Активная задача'
                              ? 'active'
                              : task.status === 'задача выполнена'
                                ? 'done'
                                : 'cancelled'
                          }`}
                          onClick={() => startEditingCell(task, 'status')}
                        >
                          {task.status}
                        </button>
                      )}
                    </td>
                    <td>
                      {editingCell &&
                      editingCell.taskId === task.id &&
                      editingCell.field === 'dueDate' ? (
                        <input
                          type="date"
                          className="cell-input"
                          autoFocus
                          value={editingValue}
                          onChange={(event) =>
                            setEditingValue(event.target.value)
                          }
                          onBlur={finishEditingCell}
                          onKeyDown={handleCellKeyDown}
                        />
                      ) : (
                        <button
                          type="button"
                          className={`cell-button ${
                            task.dueDate && task.dueDate < today
                              ? 'date-text--overdue'
                              : ''
                          }`}
                          onClick={() => startEditingCell(task, 'dueDate')}
                        >
                          {task.dueDate}
                        </button>
                      )}
                    </td>
                    <td className="actions-cell">
                      <button
                        type="button"
                        className="icon-button"
                        onClick={() => handleDeleteTask(task.id)}
                        aria-label="Удалить задачу"
                      >
                        🗑
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="add-task-wrapper">
          <button className="primary-button" onClick={openModal}>
            Добавить задачу
          </button>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div
            className="modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              onClick={closeModal}
              aria-label="Закрыть"
            >
              ×
            </button>

            <h2 className="modal-title">Добавить новую задачу</h2>

            <form className="modal-form" onSubmit={handleCreateTask}>
              <div className="form-field">
                <label className="form-label" htmlFor="description">
                  Описание
                </label>
                <input
                  id="description"
                  type="text"
                  className={`form-input ${
                    formErrors.description ? 'form-input--error' : ''
                  }`}
                  placeholder="Введите описание"
                  value={form.description}
                  onChange={(event) =>
                    handleFormChange('description', event.target.value)
                  }
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="status">
                  Статус
                </label>
                <select
                  id="status"
                  className="form-select"
                  value={form.status}
                  onChange={(event) =>
                    handleFormChange('status', event.target.value as TaskStatus)
                  }
                >
                  <option value="Активная задача">Активная задача</option>
                  <option value="задача выполнена">задача выполнена</option>
                  <option value="задача отменена">задача отменена</option>
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="dueDate">
                  Дедлайн
                </label>
                <input
                  id="dueDate"
                  type="date"
                  className={`form-input ${
                    formErrors.dueDate ? 'form-input--error' : ''
                  }`}
                  placeholder="Укажите дедлайн"
                  value={form.dueDate}
                  onChange={(event) =>
                    handleFormChange('dueDate', event.target.value)
                  }
                />
              </div>

              <div className="modal-actions modal-actions--center">
                <button type="submit" className="primary-button">
                  Добавить задачу
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
