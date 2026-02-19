import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const accountId = "c94a6d16-a2b8-4059-813d-888e9a4af162"
  const walletId = "ac2fdb84-74ef-444a-b92b-74af7a0c9031"

  console.log('--- Début du Seed ---')

  // 1. Création des Labels
  const labelsData = [
    { name: 'Alimentation', color: '#ef4444' },
    { name: 'Transport', color: '#3b82f6' },
    { name: 'Logement', color: '#10b981' },
    { name: 'Loisirs', color: '#f59e0b' },
    { name: 'Santé', color: '#ec4899' },
  ]

  const createdLabels = await Promise.all(
    labelsData.map(label => 
      prisma.label.create({
        data: { ...label, accountId }
      })
    )
  )
  console.log(`${createdLabels.length} labels créés.`)

  // 2. Création de 25 Transactions variées
  const transactions = []
  
  // Une grosse rentrée d'argent (IN) pour le solde
  transactions.push({
    amount: 2500000,
    type: 'IN',
    description: 'Salaire Mensuel',
    date: new Date(2024, 1, 1), // 1er Février
    accountId,
    walletId
  })

  // 24 dépenses (OUT) distribuées sur le mois
  for (let i = 1; i <= 24; i++) {
    const randomLabel = createdLabels[Math.floor(Math.random() * createdLabels.length)]
    
    transactions.push({
      amount: Math.floor(Math.random() * (150000 - 5000 + 1)) + 5000, // Entre 5k et 150k
      type: 'OUT',
      description: `Dépense test ${i}`,
      date: new Date(2024, 1, Math.min(i + 1, 28)), // Dates étalées
      accountId,
      walletId,
      labels: { connect: [{ id: randomLabel.id }] } // Relation Many-to-Many
    })
  }

  // Insertion en série pour éviter les surcharges
  for (const t of transactions) {
    await prisma.transaction.create({ data: t })
  }

  console.log('25 transactions injectées avec succès !')
  console.log('--- Seed Terminé ---')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })