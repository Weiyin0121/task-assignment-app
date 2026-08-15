import { Router } from "express";
import prisma from "../lib/prisma";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const developers = await prisma.developer.findMany({
      include: {
        skills: {
          include: {
            skill: true,
          },
        },
      },
    });

    res.json(developers);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to retrieve developers",
    });
  }
});

export default router;