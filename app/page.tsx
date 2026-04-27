'use client';

import type { MouseEvent, FormEvent } from "react";
import { supabaseBrowser } from "@/lib/auth/supabase-browser";
import { useState } from "react";

export default function Home() {
  // stores the generated recipe data
  const [recipe, setRecipe] = useState<any>(null)
  // tracks if we are waiting for Claude (shows "Generating...")
  const [loading, setLoading] = useState(false)
  // stores any error messages to display
  const [error, setError] = useState('')

  async function onFetch(e: MouseEvent<HTMLButtonElement>) {
    console.log('btn clicked!')
    e.preventDefault()

    const form = e.currentTarget.closest('form');
    if (!form) return;

    const formData = new FormData(form)
    
    // console.log('Email:', formData.get("email"))
    // console.log('Password:', formData.get("password"))

    const { data, error } = await supabaseBrowser.auth.signInWithPassword({
      email: String(formData.get('email')),
      password: String(formData.get('password'))
    })

    if (error) {
      console.error('Login failed:', error.message)
      return
    }

    const token = data.session?.access_token

    if (!token) {
      console.error('No access token in session')
      return
    }

    console.log('Token:', token)

    const res = await fetch('/api/recipes?page=1&limit=5', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    const payload = await res.json()
    console.log('Response status:', res.status, 'Payload:', payload)
  }

  async function onGenerateRecipe(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()    // Stop page from reloading

    // react state defaults - re-initializing
    setError('')
    setRecipe(null)
    setLoading(true)

    // Get the ingredients from the input field
    const form = e.currentTarget
    const ingredientsInput = form.querySelector('input[id="ingredients"]') as HTMLInputElement
    const ingredients = ingredientsInput?.value || ''

    if (!ingredients.trim()) {
      setError('Please enter ingredients')
      setLoading(false)
      return
    }

    try {
      // Get the user's login token
      const { data } = await supabaseBrowser.auth.getSession()
      const token = data.session?.access_token

      if (!token) {
        setError('Not logged in')
        setLoading(false)
        return
      }

      // Send ingredients to Claude API
      const res = await fetch('/api/recipes/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ingredients: ingredients.split(',').map(i => i.trim())
        })
      })

      const responseData = await res.json()

      if (!res.ok) {
        setError(responseData.error?.message || 'Failed to generate recipe')
        setLoading(false)
        return
      }

      setRecipe(responseData.recipe)
      setLoading(false)

    } catch(err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setLoading(false)
    }
  }

  return (
    // <h1>Hello</h1>
    
    <>
      {/* Login Form */}
      <form action="/api/recipes">
        <input id="email" name="email" type="email" />
        <label htmlFor="email">Email</label>

        <input id="password" name="password" type="password" />
        <label htmlFor="password">Password</label>

        <button type="button" onClick={onFetch}>Get Recipe</button>
      </form>

      <hr />

      {/* Generator Form */}
      <form onSubmit={onGenerateRecipe}>
        <input id="ingredients" type="text" placeholder="e.g., chicken, rice, garlic"/>
        <label htmlFor="ingredients">Enter ingredients (comma-separated)</label>

        <button type="submit" disabled={loading}>
          {loading ? 'Generating...' : 'Generate Recipe'}
        </button>
      </form>

      {/* Error Message */}
      {error && (
        <div style={{ color: 'red', marginTop: '10px' }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div style={{ marginTop: '20px', fontStyle: 'italic' }}>
          Generating your recipe with Claude...
        </div>
      )}

      {/* Recipe Display */}
      {recipe && !loading && (
        <div style={{ marginTop: '20px', border: '1px solid #ccc', padding: '15px' }}>
          <h2>{recipe.title}</h2>
          <p>{recipe.description}</p>

          <h3>Ingredients:</h3>
          <ul>
            {recipe.ingredients.map((ingredient: string, i: number) => (
              <li key={i}>{ingredient}</li>
            ))}
          </ul>

          <h3>Instructions:</h3>
          <ol>
            {recipe.instructions.map((instruction: string, i: number) => (
              <li key={i}>{instruction}</li>
            ))}
          </ol>

          <p><strong>Cook Time:</strong> {recipe.cookTime} minutes</p>
          <p><strong>Servings:</strong> {recipe.servings}</p>
        </div>
      )}
    </>
  );
}
