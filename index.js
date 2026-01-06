const express = require('express');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const cors = require('cors');
require('dotenv').config()
// console.log()

const app = express();
const port = process.env.PORT || 3000;

/* =======================
   MIDDLEWARE
======================= */
app.use(cors());
app.use(express.json());

/* =======================
   MONGODB CONNECTION
======================= */
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@cluster0.e0fb9mn.mongodb.net/?appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    await client.connect();

    /* =======================
       DATABASE & COLLECTIONS
    ======================= */
    const usersDB = client.db("Milestone10");

    const usersCollection = usersDB.collection("users");
    const productsCollection = usersDB.collection("products");
    const bidsCollection = usersDB.collection("bitproducts");

    /* =======================
       USERS ROUTES
    ======================= */

    app.get('/users', async (req, res) => {
      const result = await usersCollection.find().toArray();
      res.send(result);
    });

    app.get('/users/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await usersCollection.findOne(query);
      res.send(result);
    });

    app.post('/users', async (req, res) => {
      const newUser = req.body;
      const result = await usersCollection.insertOne(newUser);
      res.send(result);
    });

    app.patch('/update/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const updatedUser = req.body;

      const updatedocument = {
        $set: {
          name: updatedUser.name,
          email: updatedUser.email,
        }
      };

      const result = await usersCollection.updateOne(query, updatedocument);
      res.send(result);
    });

    app.delete('/users/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await usersCollection.deleteOne(query);
      res.send(result);
    });

    /* =======================
       PRODUCTS ROUTES
    ======================= */

    app.get('/products', async (req, res) => {
      const result = await productsCollection.find().toArray();
      res.send(result);
    });

    app.get('/products/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await productsCollection.findOne(query);
      res.send(result);
    });

    app.post('/products', async (req, res) => {
      const newproduct = req.body;
      newproduct.createdAt = new Date();

      const result = await productsCollection.insertOne(newproduct);
      res.send(result);
    });

    app.get('/products/action', async (req, res) => {
      const projectfields = { price: 1 };

      const result = await productsCollection
        .find()
        .sort({ price: -1 })
        .limit(2)
        .project(projectfields)
        .toArray();

      res.send(result);
    });

    app.get('/products/price', async (req, res) => {
      const price = req.query.price;
      const query = {};

      if (price) {
        query.price = Number(price);
      }

      const result = await productsCollection.find(query).toArray();
      res.send(result);
    });

    app.get('/latestProducts', async (req, res) => {
      const result = await productsCollection
        .find()
        .limit(5)
        .sort({ createdAt: 1 })
        .toArray();

      res.send(result);
    });

    //bitproducts

    app.post('/bidproducts', async(req,res)=>{
      const  bid=req.body;

      const cursor = await bidsCollection.insertOne(bid);
      res.send(cursor)
    })

    app.get('/bidproducts/:email', async(req,res)=>{
      const emailfromfront = req.params.email;
      const query={
        email:emailfromfront
      };

      const result=await bidsCollection.find(query).sort({bid_price:1}).toArray();
      console.log(result)
      res.send(result);

     
    })

    app.get('/productbids/:id', async(req,res)=>{
      const id=req.params.id;
      const query={p_id:id};
      
      const result = await bidsCollection.find(query).toArray();
      res.send(result)
    })

    /* =======================
       CONNECTION CHECK
    ======================= */
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");

  } finally {
    // client not closed intentionally
  }
}

run().catch(console.dir);

/* =======================
   ROOT ROUTE
======================= */
app.get('/', (req, res) => {
  res.send('hello developers');
});

/* =======================
   SERVER
======================= */
app.listen(port, () => {
  console.log(`server is running on port ${port}`);
});
