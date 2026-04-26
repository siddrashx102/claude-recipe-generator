'use client';

import type { MouseEvent, FormEvent } from "react";
import { supabaseBrowser } from "@/lib/auth/supabase-browser";
import { useState } from "react";

export default function Home() {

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

    // Get the ingredients from the input field
    const form = e.currentTarget
    const ingredientsInput = form.querySelector('input[id="ingredients"]') as HTMLInputElement
    const ingredients = ingredientsInput?.value || ''

    if (!ingredients.trim()) {
      console.error('Please enter ingredients')
      return
    }

    try {
      // Get the user's login token
      const { data } = await supabaseBrowser.auth.getSession()
      const token = data.session?.access_token

      if (!token) {
        console.error('Not logged in')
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

      const data2 = await res.json()
      console.log('Generated recipe:', data2)

    } catch(err) {
      console.error('Generation failed:', err)
    }
  }

  return (
    // <h1>Hello</h1>
    
    <>
      <form action="/api/recipes">
        <input id="email" name="email" type="email" />
        <label htmlFor="email">Email</label>

        <input id="password" name="password" type="password" />
        <label htmlFor="password">Password</label>

        <button type="button" onClick={onFetch}>Get Recipe</button>
      </form>

      <form onSubmit={onGenerateRecipe}>
        <input id="ingredients" type="text" placeholder="e.g., chicken, rice, garlic"/>
        <label htmlFor="ingredients">Enter ingredients (comma-separated)</label>

        <button type="submit">Generate Recipe</button>
        <br />
        <textarea id="result" readOnly></textarea>
      </form>
    </>
  );
}
