import mongoose from 'mongoose';

/**
 * Entidade unica do MVP: usuario (Escola ou Empresa).
 * O perfil e representado pelo campo `role`, evitando coleções especulativas.
 *
 * `timestamps: true` adiciona automaticamente `createdAt` e `updatedAt`.
 */
const userSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['escola', 'empresa'],
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true, // cria índice único no MongoDB
      lowercase: true,
      trim: true,
    },
    password: {
      type: String, // hash bcrypt — nunca em texto puro
      required: true,
    },
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
