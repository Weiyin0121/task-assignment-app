import { Router } from "express";
import prisma from "../lib/prisma";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const skills = await prisma.skill.findMany();
    res.json(skills);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to retrieve skills",
    });
  }
});

export default router;