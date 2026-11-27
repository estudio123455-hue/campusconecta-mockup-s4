import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";

export async function POST(request: Request) {
  const body = await request.json();
  const db = readDb();

  if (body.mode === "register") {
    const name = String(body.name || "").trim();
    const email = String(body.email || "")
      .trim()
      .toLowerCase();
    const password = String(body.password || "");
    const program = String(body.program || "Ingeniería de Sistemas").trim();
    const role: "estudiante" | "organizador" =
      body.role === "organizador" ? "organizador" : "estudiante";

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Completa nombre, correo y contraseña." },
        { status: 400 }
      );
    }

    const exists = db.users.some((u) => u.email.toLowerCase() === email);
    if (exists) {
      return NextResponse.json(
        {
          error:
            "Ya existe una cuenta registrada con ese correo. Inicia sesión.",
        },
        { status: 409 }
      );
    }

    const newUser = {
      id: `usr-${Date.now()}`,
      name,
      email,
      password,
      program,
      role,
    };

    db.users.push(newUser);
    const { password: _ignored, ...publicUser } = newUser;
    void _ignored;
    db.currentUser = publicUser;
    writeDb(db);

    return NextResponse.json({ user: publicUser }, { status: 201 });
  }

  if (body.mode === "logout") {
    db.currentUser = null;
    writeDb(db);
    return NextResponse.json({ user: null });
  }

  const email = String(body.email || "")
    .trim()
    .toLowerCase();
  const password = String(body.password || "");
  const role: "estudiante" | "organizador" =
    body.role === "organizador" ? "organizador" : "estudiante";

  const found = db.users.find(
    (u) => u.email.toLowerCase() === email && u.password === password
  );

  if (!found) {
    return NextResponse.json(
      {
        error:
          "Cuenta no registrada o contraseña incorrecta. Usa la pestaña Registrarse primero.",
      },
      { status: 401 }
    );
  }

  const updatedUser = { ...found, role };
  db.users = db.users.map((u) => (u.id === found.id ? updatedUser : u));
  const { password: _ignored, ...publicUser } = updatedUser;
  void _ignored;
  db.currentUser = publicUser;
  writeDb(db);

  return NextResponse.json({ user: publicUser });
}
