"use server"

import { signIn, signOut } from "@/auth"

/** `prompt: select_account` lets people pick which Google account to use, even if one is already signed in. */
export async function signInWithGoogle() {
  await signIn("google", { redirectTo: "/settings" }, { prompt: "select_account" })
}

export async function signOutOfCozyTask() {
  await signOut({ redirectTo: "/settings" })
}
