'use client';

import type { MouseEvent } from "react";
import { supabaseBrowser } from "@/lib/auth/supabase-browser";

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

      <form action="/api/recipes/generate">
        <input id="ingredients" type="text" />
        <label htmlFor="ingredients">Enter ingredients (comma-separated)</label>

        <button type="submit">Generate Recipe</button>
        <br />
        <textarea name="" id=""></textarea>
      </form>
    </>
  );
}
