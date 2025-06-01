const express = require('express');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 5000;
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config();

app.use(cors());
app.use(express.json());


const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster1.p8zcdk4.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1`;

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


    const recipeCollection = client.db('recipeDB').collection('recipes');
    const topRecipeCollection = client.db('topRecipeDB').collection('topRecipes');
    const blogCollection = client.db('blogDB').collection('blogs');

    // === Recipes ===
    app.get('/recipes', async (req, res) => {
      const result = await recipeCollection.find().toArray();
      res.send(result);
    });

    app.get('/recipes/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await recipeCollection.findOne(query);
      res.send(result);
    });

    app.post('/recipes', async (req, res) => {
      const newRecipe = req.body;
      const result = await recipeCollection.insertOne(newRecipe);
      res.send(result);
    });

    app.put('/recipes/:id', async (req, res) => {
      const id = req.params.id;
      const filter = { _id: new ObjectId(id) };
      const options = { upsert: true };
      const updatedRecipe = req.body;
      const updatedDoc = {
        $set: updatedRecipe
      };
      const result = await recipeCollection.updateOne(filter, updatedDoc, options);
      res.send(result);
    });

    app.delete('/recipes/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await recipeCollection.deleteOne(query);
      res.send(result);
    });

    // === Top Recipes ===
    app.get('/topRecipes', async (req, res) => {
      try {
        const result = await topRecipeCollection
          .find()
          .sort({ likes: -1 })
          .limit(6)
          .toArray();
        res.send(result);
      } catch (error) {
        console.error('Error fetching top liked recipes:', error);
        res.status(500).send({ error: 'Failed to fetch top liked recipes' });
      }
    });

    app.post('/topRecipes', async (req, res) => {
      const recipe = req.body;
      try {
        const result = await topRecipeCollection.insertOne(recipe);
        res.send(result);
      } catch (error) {
        console.error('Insert failed', error);
        res.status(500).send({ error: 'Failed to insert top recipe' });
      }
    });

    // === Blogs ===
    app.get('/blogs', async (req, res) => {
      try {
        const result = await blogCollection.find().toArray();
        res.send(result);
      } catch (error) {
        console.error('Failed to fetch blogs:', error);
        res.status(500).send({ error: 'Failed to fetch blogs' });
      }
    });

    app.get('/blogs/:id', async (req, res) => {
      const id = req.params.id;
      try {
        const blog = await blogCollection.findOne({ _id: new ObjectId(id) });
        if (!blog) {
          return res.status(404).send({ error: 'Blog not found' });
        }
        res.send(blog);
      } catch (error) {
        console.error('Failed to fetch blog:', error);
        res.status(500).send({ error: 'Failed to fetch blog' });
      }
    });

    app.post('/blogs', async (req, res) => {
      const blog = req.body;
      try {
        const result = await blogCollection.insertOne(blog);
        res.send(result);
      } catch (error) {
        console.error('Failed to insert blog:', error);
        res.status(500).send({ error: 'Failed to insert blog' });
      }
    });

    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // await client.close(); 
  }
}
run().catch(console.dir);


app.get('/', (req, res) => {
  res.send('Recipe server is running');
});


app.listen(port, () => {
  console.log(`Recipe server is running on port ${port}`);
});
