# Fraud Detection Analysis – MongoDB

## 1. Prérequis

* MongoDB installé (version 6.x ou plus)
* MongoDB Compass
* Dataset `FraudShield_Banking_Data.csv`

## 2. Import des données

Créer la base de données et importer les transactions :

```bash
mongoimport --db=fraudshield_banking --collection=transactions --type csv --headerline --file=/home/users/Documents/FraudShield_Banking_Data.csv
```

Vérifier que les données sont bien importées :
```javascript
db.transactions.countDocuments()
```
Vous devez en avoir 50 000 documents

## 3. Création des index

Créer les index utilisés pour optimiser les requêtes :

```javascript
db.transactions.createIndex({Customer_ID:1})

db.transactions.createIndex({
  Customer_ID:1,
  Fraud_Label:1,
  Transaction_Date:1,
  "Transaction_Amount (in Million)":-1
})
```

## 4. Création des vues

### Vue publique (données anonymisées (exemples))

```javascript
db.createView(
  "public_transactions",
  "transactions",
  [{
    $project:{
    IP_Address:0,
    Device_ID:0,
    Customer_Home_Location:0
    }}
  ]
)
```


## 5. Génération de la vue matérialisée

Créer les statistiques journalières :

```javascript
db.transactions.aggregate([{
    $group:{
        _id:{date:"$Transaction_Date", merchant_type:"$Merchant_Category"},
        nb_transac:{$sum:1},
        nb_fraude:{$sum:{$cond:{if :{$eq :['$Fraud_Label','Fraud']}, then:1,else:0}}},
        montant_fraude: {$sum:{$cond:{if :{$eq :['$Fraud_Label','Fraud']}, then:"$Transaction_Amount (in Million)",else:0}}}
    }},{
    $sort:{"_id.date":1,nb_fraude:-1}
    },{
    $group:{
        _id:"$_id.date",
        nb_transac_total:{$sum:"$nb_transac"},
        nb_fraude_total:{$sum:"$nb_fraude"},
        montant_fraude_total:{$sum:"$montant_fraude"},
        type_merchant:{$push:"$_id.merchant_type"}
    }
    },{
    $project:{
        _id:0,
        Date:"$_id",
        nb_transac_total:1,
        nb_fraude_total:1,
        montant_fraude_total:1,
        taux_fraude:{$cond:{if :{ $eq: ["$nb_transac_total",0]},
                                                then:"Aucune Trasaction",
                                                else:{$multiply:[{$divide: ["$nb_fraude_total","$nb_transac_total" ]},100]}}},
        top_3_merchants: {$slice:["$type_merchant", 3]}
    }},{
        $out:"daily_fraud_stats"
}])
```

## 6. Exécution des requêtes d'analyse

Les requêtes principales sont disponibles dans :

* `queries.js`

Exemple :

```javascript
db.transactions.aggregate([{
  $match:{Fraud_Label:"Fraud"}
},{
  $group:{
    _id:"$Customer_ID",
    nb_fraudes:{$sum:1}
  }
}])
```

## 7. Dashboard temps réel

Les métriques du dashboard sont calculées avec les requêtes suivantes :

* Fraudes dernières 24h
* Top catégories marchands à risque
* Clients à risque critique
* Montant total des fraudes
* Taux de fraude glissant (1h)

Les requêtes sont disponibles dans `queries.js`.

## 8. Reproduction des résultats

Pour reproduire entièrement l'analyse :

1. Importer les données (`mongoimport`)
2. Créer les index
3. Créer les vues
4. Générer les statistiques (`daily_fraud_stats`)
5. Exécuter les requêtes d'analyse

Tous les résultats devraient correspondre aux résultats présentés dans le rapport à part, peut être, les questions modifiées après coup durant la séance de mercredi.

## Dossier ScreenShots

Le dossier `/screenshots` comporte les différents résultats des questions où devaient être utilisés `.explain('executionStats')`