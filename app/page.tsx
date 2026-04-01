'use client'

import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, ClipboardList, Plus, Trash2 } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

type Todo = {
  id: string
  title: string
  done: boolean
  createdAt: string
}

const STORAGE_KEY = 'nextjs-functional-todos'

const initialTodos: Todo[] = [
  {
    id: '1',
    title: 'Configurer la page d accueil',
    done: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Ajouter la gestion des taches',
    done: false,
    createdAt: new Date().toISOString(),
  },
]

export default function Page() {
  const [todos, setTodos] = useState<Todo[]>(initialTodos)
  const [title, setTitle] = useState('')

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return

    try {
      const parsed = JSON.parse(saved) as Todo[]
      if (Array.isArray(parsed)) {
        setTodos(parsed)
      }
    } catch {
      // Ignore invalid localStorage values.
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  }, [todos])

  const total = todos.length
  const doneCount = todos.filter((todo) => todo.done).length
  const pendingCount = total - doneCount
  const progress = total === 0 ? 0 : Math.round((doneCount / total) * 100)

  const sortedTodos = useMemo(
    () =>
      [...todos].sort(
        (a, b) =>
          Number(a.done) - Number(b.done) ||
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [todos],
  )

  const doneTodos = sortedTodos.filter((todo) => todo.done)
  const pendingTodos = sortedTodos.filter((todo) => !todo.done)

  const addTodo = () => {
    const cleanTitle = title.trim()
    if (!cleanTitle) return

    const newTodo: Todo = {
      id: crypto.randomUUID(),
      title: cleanTitle,
      done: false,
      createdAt: new Date().toISOString(),
    }

    setTodos((prev) => [newTodo, ...prev])
    setTitle('')
  }

  const toggleTodo = (id: string, checked: boolean) => {
    setTodos((prev) =>
      prev.map((todo) => (todo.id === id ? { ...todo, done: checked } : todo)),
    )
  }

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id))
  }

  const clearDone = () => {
    setTodos((prev) => prev.filter((todo) => !todo.done))
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-4xl px-4 py-10 md:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">TaskFlow</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Tableau de bord Next.js fonctionnel pour gerer tes taches.
          </p>
        </div>
        <Badge variant="secondary">Next.js App Router</Badge>
      </div>

      <section className="mb-6 grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Total</CardDescription>
            <CardTitle className="text-2xl">{total}</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground flex items-center gap-2 text-sm">
            <ClipboardList className="size-4" />
            Taches enregistrees
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Terminees</CardDescription>
            <CardTitle className="text-2xl">{doneCount}</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground flex items-center gap-2 text-sm">
            <CheckCircle2 className="size-4" />
            Taches completees
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>En attente</CardDescription>
            <CardTitle className="text-2xl">{pendingCount}</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-sm">
            {progress}% du travail termine
          </CardContent>
        </Card>
      </section>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Progression</CardTitle>
          <CardDescription>Suivi global de tes taches</CardDescription>
        </CardHeader>
        <CardContent>
          <Progress value={progress} />
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Nouvelle tache</CardTitle>
          <CardDescription>Ajoute rapidement une action a suivre</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <Input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') addTodo()
            }}
            placeholder="Ex: Finaliser la page d inscription"
          />
          <Button onClick={addTodo} className="sm:w-auto">
            <Plus className="size-4" />
            Ajouter
          </Button>
        </CardContent>
      </Card>

      <Tabs defaultValue="all">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <TabsList>
            <TabsTrigger value="all">Toutes ({total})</TabsTrigger>
            <TabsTrigger value="pending">En attente ({pendingCount})</TabsTrigger>
            <TabsTrigger value="done">Terminees ({doneCount})</TabsTrigger>
          </TabsList>
          <Button
            variant="outline"
            size="sm"
            onClick={clearDone}
            disabled={doneCount === 0}
          >
            <Trash2 className="size-4" />
            Supprimer les terminees
          </Button>
        </div>

        <TabsContent value="all">
          <TodoList todos={sortedTodos} onToggle={toggleTodo} onDelete={deleteTodo} />
        </TabsContent>
        <TabsContent value="pending">
          <TodoList
            todos={pendingTodos}
            onToggle={toggleTodo}
            onDelete={deleteTodo}
          />
        </TabsContent>
        <TabsContent value="done">
          <TodoList todos={doneTodos} onToggle={toggleTodo} onDelete={deleteTodo} />
        </TabsContent>
      </Tabs>
    </main>
  )
}

function TodoList({
  todos,
  onToggle,
  onDelete,
}: {
  todos: Todo[]
  onToggle: (id: string, checked: boolean) => void
  onDelete: (id: string) => void
}) {
  if (todos.length === 0) {
    return (
      <Card>
        <CardContent className="text-muted-foreground py-10 text-center text-sm">
          Aucune tache dans cette vue.
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardContent className="flex flex-col gap-3">
        {todos.map((todo) => (
          <div
            key={todo.id}
            className="flex items-center justify-between gap-3 rounded-lg border p-3"
          >
            <label className="flex min-w-0 items-center gap-3">
              <Checkbox
                checked={todo.done}
                onCheckedChange={(checked) => onToggle(todo.id, checked === true)}
              />
              <span
                className={
                  todo.done
                    ? 'text-muted-foreground line-through'
                    : 'text-foreground'
                }
              >
                {todo.title}
              </span>
            </label>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onDelete(todo.id)}
              aria-label="Supprimer la tache"
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
