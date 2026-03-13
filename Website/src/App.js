import React, { Component } from 'react'
import Video from './Video'
import Landing from './pages/Landing'
import ProductCatalog from './pages/ProductCatalog'
import ProductDetail from './pages/ProductDetail'
import TryOnPage from './pages/TryOnPage'
import CheckoutPage from './pages/CheckoutPage'
import LanguageProvider from './context/LanguageContext'
import { BrowserRouter as Router, Switch, Route } from 'react-router-dom';

class App extends Component {
	render() {
		return (
			<LanguageProvider>
				<Router>
					<Switch>
						<Route path="/" exact component={Landing} />
						<Route path="/shop" exact component={ProductCatalog} />
						<Route path="/product/:id" component={ProductDetail} />
						<Route path="/tryon" component={TryOnPage} />
						<Route path="/checkout" component={CheckoutPage} />
						<Route path="/:url" component={Video} />
					</Switch>
				</Router>
			</LanguageProvider>
		)
	}
}

export default App;
