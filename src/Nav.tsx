import "./Navigation.css";


function Navigation (){
    return <nav className="mainNav">
        <a href='/' className="title"> Algorithmic Solutions for Network Optimization</a>
        <ul>
            <li>
                <a href='/kruskal'>Kruskal</a>
                </li>
                <li>
                <a href='/prim'>Prim</a>
            </li>
        </ul>
    </nav>
}

export default Navigation